#!/usr/bin/env bash
# Check that this server can run the kit. Run ON the server from the repo root, after bootstrap.sh and push.sh.
#
#   bash deploy/vps/verify.sh
#
# Exits non-zero when anything required is missing. Prints key names from .env as set/unset, never their values.
set -uo pipefail
cd "$(dirname "$0")/../.."

fail=0
ok() { printf '  ok    %s\n' "$*"; }
bad() { printf '  FAIL  %s\n' "$*"; fail=1; }
warn() { printf '  warn  %s\n' "$*"; }
section() { printf '\n== %s\n' "$*"; }

section "Node"
node_major=$(node -p 'process.versions.node.split(".")[0]' 2> /dev/null || echo 0)
if [ "$node_major" -ge 22 ]; then ok "node $(node -v)"; else bad "node 22+ required (found ${node_major})"; fi

section "FFmpeg"
ff_major=$(ffmpeg -version 2> /dev/null | head -1 | sed -E 's/^[^0-9]*([0-9]+).*/\1/')
if [ "${ff_major:-0}" -ge 7 ] 2> /dev/null; then ok "ffmpeg $(ffmpeg -version | head -1 | cut -d' ' -f3)"; else bad "ffmpeg 7+ required: cut-silences and apply-cuts use -/filter_complex"; fi
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
printf '[0:v]null[v]\n' > "$tmp/fc.txt"
if ffmpeg -v error -f lavfi -i testsrc=duration=0.2:size=64x64 -/filter_complex "$tmp/fc.txt" -map '[v]' -f null - 2> /dev/null; then ok "-/filter_complex <file> works"; else bad "-/filter_complex <file> not supported"; fi
ffmpeg -hide_banner -encoders 2> /dev/null | grep -q libx264 && ok "libx264" || bad "libx264 missing"
filters=$(ffmpeg -hide_banner -filters 2> /dev/null)
for f in afade concat trim atrim signalstats lut3d colortemperature loudnorm afftdn sidechaincompress ebur128; do
  printf '%s' "$filters" | grep -qw "$f" || bad "ffmpeg filter missing: $f"
done
command -v ffprobe > /dev/null && ok "ffprobe" || bad "ffprobe missing"

section "Dependencies and renderer"
[ -d node_modules ] || { echo "  installing npm dependencies (npm ci)"; npm ci > /dev/null 2>&1 || bad "npm ci failed"; }
if npx --no-install hyperframes doctor > "$tmp/doctor.txt" 2>&1; then ok "hyperframes doctor"; else bad "hyperframes doctor failed (try: npx hyperframes browser)"; tail -8 "$tmp/doctor.txt" | sed 's/^/        /'; fi

section "Kit checks"
npm run --silent check > "$tmp/check.txt" 2>&1 && ok "npm run check" || { bad "npm run check"; tail -5 "$tmp/check.txt" | sed 's/^/        /'; }
npm run --silent check:skills > /dev/null 2>&1 && ok "skills in sync" || bad "npm run check:skills"
if npm test > "$tmp/test.txt" 2>&1; then ok "npm test: $(grep -E '^ℹ pass' "$tmp/test.txt" | tr -s ' ') $(grep -E '^ℹ skipped' "$tmp/test.txt" | tr -s ' ')"; else bad "npm test"; grep -E '^(✖|ℹ (pass|fail))' "$tmp/test.txt" | head -6 | sed 's/^/        /'; fi

section "Secrets (names only)"
if [ -f .env ]; then
  mode=$(stat -c %a .env)
  [ "$mode" = 600 ] && ok ".env is mode 600" || warn ".env is mode $mode (run: chmod 600 .env)"
  for k in ELEVENLABS_API_KEY OPENAI_API_KEY GEMINI_API_KEY GROQ_API_KEY KIE_API_KEY CLICKUP_API_KEY; do
    grep -qE "^$k=.+" .env && ok "$k is set" || warn "$k is not set"
  done
else
  bad ".env missing: push.sh copies it, or create it from .env.example"
fi

section "Optional"
command -v whisper-cli > /dev/null && [ -f "$HOME/.cache/whisper-cpp/ggml-small.en.bin" ] && ok "offline transcription (whisper-cli + small.en)" || warn "no offline transcription (bootstrap.sh --with-whisper); ElevenLabs Scribe still works"
command -v claude > /dev/null && ok "claude $(claude --version 2> /dev/null | head -1)" || warn "claude not on PATH"
command -v tmux > /dev/null && ok "tmux" || warn "tmux missing: run Claude Code inside tmux so a dropped SSH session does not kill a render"

section "Capacity"
mem_gb=$(awk '/MemTotal/ {printf "%d", $2 / 1048576}' /proc/meminfo)
swap_gb=$(awk '/SwapTotal/ {printf "%d", $2 / 1048576}' /proc/meminfo)
free_gb=$(df -BG --output=avail . | tail -1 | tr -dc 0-9)
echo "  RAM ${mem_gb} GB, swap ${swap_gb} GB, disk free ${free_gb} GB, $(nproc) vCPU"
[ "$mem_gb" -ge 24 ] && ok "RAM is enough for 4K edits" || warn "under 24 GB RAM: run one encode at a time"

printf '\n'
[ "$fail" = 0 ] && echo "verify: all required checks passed" || echo "verify: FAILED, fix the lines marked FAIL"
exit "$fail"
