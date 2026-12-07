#!/usr/bin/env bash
# Bootstrap a fresh Debian/Ubuntu x86_64 server for this edit kit. Run ON the server as a normal user with sudo.
#
#   bash bootstrap.sh [--with-whisper] [--swap-gb N]
#
# Installs: Node 22 (official tarball, checksum-verified), a static FFmpeg 7+ (the kit's cut scripts use
# `-/filter_complex <file>`, which needs FFmpeg 7; Ubuntu 24.04's packaged 6.1 does not have it), the system
# libraries headless Chrome needs, and Claude Code. --with-whisper builds whisper.cpp and downloads the small.en
# model (free offline transcription). --swap-gb adds a swap file as a safety net: it is not extra capacity,
# 4K encodes still want 24+ GB of RAM.
#
# Nothing is started, nothing is opened to the network, and no credentials are read or written.
set -euo pipefail

WITH_WHISPER=0
SWAP_GB=0
while [ $# -gt 0 ]; do
  case "$1" in
    --with-whisper) WITH_WHISPER=1 ;;
    --swap-gb) SWAP_GB="${2:?--swap-gb needs a number}"; shift ;;
    -h | --help) sed -n '2,14p' "$0"; exit 0 ;;
    *) echo "unknown option: $1" >&2; exit 2 ;;
  esac
  shift
done

log() { printf '\n==> %s\n' "$*"; }
die() { printf 'ERROR: %s\n' "$*" >&2; exit 1; }

[ "$(id -u)" -ne 0 ] || die "run as a normal user with sudo, not as root"
command -v sudo > /dev/null || die "sudo is required"
[ "$(uname -m)" = x86_64 ] || die "x86_64 only: headless Chrome is not reliably built for Linux ARM"
# shellcheck disable=SC1091
. /etc/os-release
case "${ID:-}" in ubuntu | debian) ;; *) die "Debian or Ubuntu only (found ${ID:-unknown})" ;; esac

mem_gb=$(awk '/MemTotal/ {printf "%d", $2 / 1048576}' /proc/meminfo)
[ "$mem_gb" -ge 24 ] || echo "WARNING: ${mem_gb} GB RAM. 4K edits want 24-32 GB; run one encode at a time (see docs/VPS.md)."
free_gb=$(df -BG --output=avail "$HOME" | tail -1 | tr -dc 0-9)
[ "$free_gb" -ge 60 ] || die "only ${free_gb} GB free in $HOME; need 60+ (projects are ~8 GB, renders and 4K intermediates add more)"

BIN="$HOME/.local/bin"
mkdir -p "$BIN"
case ":$PATH:" in *":$BIN:"*) ;; *) export PATH="$BIN:$PATH" ;; esac
for rc in "$HOME/.profile" "$HOME/.bashrc"; do
  grep -qs '\.local/bin' "$rc" 2> /dev/null || echo 'export PATH="$HOME/.local/bin:$PATH"' >> "$rc"
done
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

apt_quiet() { sudo DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends "$@"; }
# Package names differ between releases (t64 suffixes on Ubuntu 24.04): try each, report what was skipped.
apt_try() { for p in "$@"; do if apt_quiet "$p" > /dev/null 2>&1; then echo "  ok      $p"; else echo "  skipped $p (not in this release)"; fi; done; }

log "system packages"
sudo apt-get update -y
apt_quiet curl ca-certificates git rsync tmux xz-utils unzip python3 build-essential cmake pkg-config lsof procps

log "libraries and fonts for headless Chrome"
apt_try libnss3 libatk1.0-0 libatk1.0-0t64 libatk-bridge2.0-0 libatk-bridge2.0-0t64 libcups2 libcups2t64 libdrm2 \
  libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 libasound2 libasound2t64 libpango-1.0-0 \
  libcairo2 libxshmfence1 libgtk-3-0 libgtk-3-0t64 fonts-liberation fonts-noto-color-emoji

log "Node 22"
node_major=$(node -p 'process.versions.node.split(".")[0]' 2> /dev/null || echo 0)
if [ "$node_major" -ge 22 ]; then
  echo "  node $(node -v) already installed"
else
  base=https://nodejs.org/dist/latest-v22.x
  curl -fsSL "$base/SHASUMS256.txt" -o "$TMP/SHASUMS256.txt"
  file=$(awk '/linux-x64\.tar\.xz$/ {print $2}' "$TMP/SHASUMS256.txt")
  [ -n "$file" ] || die "could not find the Node 22 linux-x64 tarball in SHASUMS256.txt"
  curl -fsSL "$base/$file" -o "$TMP/$file"
  (cd "$TMP" && grep " $file\$" SHASUMS256.txt | sha256sum -c -)
  rm -rf "$HOME/.local/node"
  mkdir -p "$HOME/.local/node"
  tar -xJf "$TMP/$file" -C "$HOME/.local/node" --strip-components=1
  for b in node npm npx; do ln -sf "$HOME/.local/node/bin/$b" "$BIN/$b"; done
  echo "  installed node $(node -v)"
fi

log "FFmpeg 7+"
ff_major() { ffmpeg -version 2> /dev/null | head -1 | sed -E 's/^[^0-9]*([0-9]+).*/\1/'; }
if command -v ffmpeg > /dev/null && [ "$(ff_major)" -ge 7 ] 2> /dev/null; then
  echo "  ffmpeg $(ffmpeg -version | head -1 | cut -d' ' -f3) already installed"
else
  url=https://johnvansickle.com/ffmpeg/releases/ffmpeg-release-amd64-static.tar.xz
  curl -fsSL "$url" -o "$TMP/ffmpeg.tar.xz"
  curl -fsSL "$url.md5" -o "$TMP/ffmpeg.md5"
  (cd "$TMP" && sed 's#ffmpeg-release-amd64-static\.tar\.xz#ffmpeg.tar.xz#' ffmpeg.md5 | md5sum -c -)
  rm -rf "$HOME/.local/ffmpeg"
  mkdir -p "$HOME/.local/ffmpeg"
  tar -xJf "$TMP/ffmpeg.tar.xz" -C "$HOME/.local/ffmpeg" --strip-components=1
  ln -sf "$HOME/.local/ffmpeg/ffmpeg" "$BIN/ffmpeg"
  ln -sf "$HOME/.local/ffmpeg/ffprobe" "$BIN/ffprobe"
fi
[ "$(ff_major)" -ge 7 ] || die "FFmpeg is older than 7 (is /usr/bin/ffmpeg ahead of $BIN on PATH?)"
# The exact feature the kit depends on, not just the version number.
printf '[0:v]null[v]\n' > "$TMP/fc.txt"
ffmpeg -v error -f lavfi -i testsrc=duration=0.2:size=64x64 -/filter_complex "$TMP/fc.txt" -map '[v]' -f null - \
  || die "this FFmpeg does not support -/filter_complex <file>"
ffmpeg -hide_banner -encoders 2> /dev/null | grep -q libx264 || die "this FFmpeg build has no libx264"
echo "  ffmpeg $(ffmpeg -version | head -1 | cut -d' ' -f3): libx264 and -/filter_complex work"

if [ "$WITH_WHISPER" = 1 ]; then
  log "whisper.cpp (offline transcription)"
  git clone --depth 1 https://github.com/ggml-org/whisper.cpp "$TMP/whisper.cpp"
  cmake -S "$TMP/whisper.cpp" -B "$TMP/whisper.cpp/build" -DCMAKE_BUILD_TYPE=Release -DBUILD_SHARED_LIBS=OFF > /dev/null
  cmake --build "$TMP/whisper.cpp/build" -j"$(nproc)" --config Release > /dev/null
  install -m 755 "$TMP/whisper.cpp/build/bin/whisper-cli" "$BIN/whisper-cli"
  mkdir -p "$HOME/.cache/whisper-cpp"
  [ -f "$HOME/.cache/whisper-cpp/ggml-small.en.bin" ] \
    || curl -fL -o "$HOME/.cache/whisper-cpp/ggml-small.en.bin" https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small.en.bin
  echo "  whisper-cli and the small.en model installed"
fi

log "Claude Code"
npm config set prefix "$HOME/.local"
npm install -g @anthropic-ai/claude-code > /dev/null
echo "  $(claude --version 2> /dev/null || echo 'installed')"

if [ "$SWAP_GB" -gt 0 ]; then
  log "swap file (${SWAP_GB} GB, a safety net only)"
  if swapon --show | grep -q .; then
    echo "  swap already configured, leaving it alone"
  else
    sudo fallocate -l "${SWAP_GB}G" /swapfile
    sudo chmod 600 /swapfile
    sudo mkswap /swapfile > /dev/null
    sudo swapon /swapfile
    grep -q '^/swapfile ' /etc/fstab || echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab > /dev/null
  fi
fi

log "done"
cat << 'EOF'
Next, from your Mac:
  deploy/vps/push.sh <user@host>
Then on the server:
  cd ~/hyperframes-student-kit && npm ci && bash deploy/vps/verify.sh
  claude        # first run: log in interactively. This script never touches credentials.
Open a new shell (or `source ~/.profile`) so PATH picks up ~/.local/bin.
EOF
