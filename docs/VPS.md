# Running the kit on a private server

The 4K edits are memory-hungry (trim and concat filter graphs on 2160x3840 footage), so they are better run on a
server than on a laptop that also runs a browser and a VM. The plan: **Claude Code runs on the server**, you SSH in
(inside tmux), upload raw footage, and pull renders back. The tooling is in `deploy/vps/`.

## What the server needs

| | Minimum | Comfortable |
| --- | --- | --- |
| CPU | 8 vCPU, **x86_64** | 8-16 vCPU |
| RAM | 24 GB | 32 GB |
| Disk | 100 GB NVMe | 250 GB (projects are ~8 GB; each short adds 0.4-0.8 GB, and 4K intermediates are large) |
| OS | Ubuntu 22.04/24.04 or Debian 12 | same |
| GPU | not needed (everything encodes on the CPU) | |

x86_64 only: headless Chrome, which renders every graphic, is not reliably built for Linux ARM. Swap is a safety net,
not capacity: on a 17 GB Mac, three parallel 4K encodes pushed 37 GB into swap and ran 10x slower than one at a time.
**Run one 4K encode at a time**, here and there.

FFmpeg must be **7 or newer**: `cut-silences` and `apply-cuts` use the `-/filter_complex <file>` syntax. Ubuntu 24.04
ships 6.1, which fails on the first edit. `bootstrap.sh` installs a static 7+ build and tests that exact syntax.

## Order of operations

1. **Copy the bootstrap to the server and run it** (from the repo on your Mac):

   ```sh
   scp deploy/vps/bootstrap.sh you@server:
   ssh you@server 'bash bootstrap.sh --with-whisper --swap-gb 16'
   ```

   Installs Node 22 (checksum-verified), FFmpeg 7+, Chrome's system libraries, Claude Code, and optionally
   whisper.cpp and a swap file. It reads and writes no credentials and opens no ports.

2. **Preview, then push everything** (about 9 GB, `.env` included, `node_modules` left out):

   ```sh
   deploy/vps/push.sh you@server --dry-run     # lists what would be copied, changes nothing
   deploy/vps/push.sh you@server               # asks for confirmation, then rsync over ssh
   ```

   Re-runnable: only changes are sent, an interrupted copy resumes, nothing on the server is deleted. It also
   copies Claude Code's project memory notes under the server's own path key.

3. **Verify the server** (installs dependencies, runs the kit's checks and tests, checks tools and secrets by *name*):

   ```sh
   ssh you@server 'cd hyperframes-student-kit && npm ci && bash deploy/vps/verify.sh'
   ```

4. **Prove the renders match.** The kit was reviewed on macOS; Linux Chrome can draw fonts and edges differently.
   Re-render one short you already approved and compare it with the Mac draft:

   ```sh
   ssh you@server 'cd hyperframes-student-kit && bash deploy/vps/compare-render.sh img-9405-best-time'
   ```

   It prints video SSIM and loudness for both. Do not trust server renders until this says `parity: OK`; if it says
   `CLOSE` or `DIFFERENT`, open both and look at the caption stacks and text edges first.

5. **Log in to Claude Code on the server** (once): run `claude` and follow the prompt. Nothing here handles
   credentials. For your global skills and rules, clone your claudefiles repo on the server and run `/setup` inside
   it (that command only works inside that repo); the hook sound players are platform-specific and resolved by it.

6. **Work in tmux** so a dropped SSH session cannot kill a render: `tmux new -s edit`, then `claude` in the kit folder.

7. **Bring renders home:**

   ```sh
   deploy/vps/pull.sh you@server img-9405-orchestration     # -> ~/Desktop/videos/vps/<slug>/
   deploy/vps/pull.sh you@server --all
   ```

   Approved finals still go to `~/Desktop/videos` after you have watched and listened to them.

## Securing it (do this before step 2)

The server will hold unreleased footage and your API keys. None of this is automated, because a wrong SSH change
can lock you out; do it from a second open session.

- SSH keys only: set `PasswordAuthentication no` in `/etc/ssh/sshd_config.d/`, reload sshd, test a new login first.
- Firewall: `sudo ufw allow OpenSSH && sudo ufw enable`. The kit opens no public service; previews are local only.
- `sudo apt install unattended-upgrades`; keep `.env` at mode 600 (`push.sh` does this, `verify.sh` checks it).
- Keep Claude Code on its normal permission prompts. Do not run it with permissions bypassed on a server.
- Provider snapshots and backups contain the footage too. Pick a provider and region you are comfortable with.
- Rotate the API keys in `.env` if the box is ever shared or compromised; they are the only secrets on it.

## Known differences from the Mac

- Project memory notes are keyed by the absolute path, so they are copied to the key for the server's path
  (`push.sh --no-memory` skips this). Session history does not move.
- `whisper-cli` comes from a source build instead of Homebrew; the model is `ggml-small.en.bin` in
  `~/.cache/whisper-cpp/`, where `transcribe-local.mjs` expects it. ElevenLabs Scribe is unchanged.
- Everything else in the kit is portable Node and FFmpeg; `stop-services` already supports Linux.
- The Mac stays the place to watch and listen. A render that has not been played on a real speaker and screen is not
  approved, wherever it was made.
