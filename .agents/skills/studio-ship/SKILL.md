---
name: studio-ship
description: Commit and push work on this kit, and keep STUDIO-FOUNDATION.md current on every push. It regenerates the skills table, writes a dated change-log entry, runs the checks, then commits and pushes. Use every time the user says "commit and push", "push our changes", "ship this", "studio-ship" or "update the studio foundation file" in this repo.
---

# studio-ship

Every commit and push in this repo goes through this skill. `STUDIO-FOUNDATION.md` is the running overview of
what the fork adds, so it changes in the same push as the work it describes. The skill never publishes videos and
never force-pushes.

## Steps

1. **Look at the change.** Run `git status --short`, `git diff --stat` and `git log --oneline @{u}..HEAD` (no upstream yet: `origin/main..HEAD`). Read the
   diff of every changed source file. Untracked files count: a tracked file may import one (for example a new
   `scripts/lib/*.mjs`).
2. **Refuse private material.** Nothing under `video-projects/`, raw footage, renders, transcripts, `.env` or
   credentials gets committed. Search the staged diff for absolute home paths (`/Users/`, `/home/`). Move
   machine-specific settings to the gitignored `.claude/settings.local.json`, and write examples as `~/...`.
3. **Plan the commits.** Use one Conventional Commit per concern (`feat`, `fix`, `docs`, `chore`, `refactor`,
   `test`), with a lowercase imperative subject under 72 characters. If the change spans several concerns, ask:

   ```
   AskUserQuestion:
     question: "These changes cover <N> separate concerns: <list>. How should they be committed?"
     header: "Commits"
     multiSelect: false
     options:
       - label: "Split by concern (Recommended)"
         description: "One commit per concern, then one push."
       - label: "One commit"
         description: "Everything in a single commit."
   ```

4. **Update `STUDIO-FOUNDATION.md`.**
   - Run `git fetch -q origin main`, then `node scripts/studio-foundation.mjs` to regenerate the skills table.
   - If the change adds a capability, edit "What this fork adds" (one line, in the matching bullet).
   - Add the change-log entry at the top of "Change log", under today's date (`### YYYY-MM-DD`; add to that
     heading if it already exists). Write user-facing bullets, one per change, at most five, and no file-by-file
     lists. Put commit hashes on a `Commits:` line. The hashes exist only after committing (step 6), so write the
     bullets now and fill in the line in step 6.
5. **Verify.** `npm test`, `npm run check:skills` (run `npm run sync:skills` first if a skill changed) and
   `node scripts/studio-foundation.mjs --check`. Save the output to a scratch file and read it from there. Fix
   failures (at most 3 attempts), then report what still fails.
6. **Commit and push.** Stage files by path, never with `git add -A` on ignored folders; a changed skill also stages its `.agents/skills/<name>/` mirror. Make the planned commits
   with `STUDIO-FOUNDATION.md` in the last one. Then write the hashes of the earlier commits on the entry's
   `Commits:` line plus "and this entry", and fold that into the last commit with `git commit --amend --no-edit`
   (only before pushing; never amend a pushed commit). Push with `git push`.
7. **Report.** List each commit (hash and subject), the push range, the test result, and anything you skipped
   or that still fails.

## Example change-log entry

```markdown
### 2026-12-07
Commits: `937d1f7`, `fb3d691`, and this entry
- `tiktok` look for the builder and `make-clips` (glass captions, hook cards, zoom cuts, safe zones).
- VPS bootstrap, push, pull and verify scripts (`deploy/vps`, `docs/VPS.md`).
```
