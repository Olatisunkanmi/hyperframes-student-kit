#!/usr/bin/env bash
# Copy this working tree to the server over SSH: code, .env (API keys), every project and private footage.
# Run from anywhere on your Mac. Uses rsync over ssh only; nothing goes through a cloud drive.
#
#   deploy/vps/push.sh user@host [--dest DIR] [--dry-run] [--print-only] [--no-memory] [--yes]
#
#   --dest DIR     destination on the server (default: hyperframes-student-kit, relative to its home)
#   --dry-run      rsync -n: list what would be copied, change nothing
#   --print-only   print the commands that would run and exit
#   --no-memory    do not copy Claude Code's project memory notes
#   --yes          skip the confirmation prompt
#
# Safe to re-run: rsync only sends what changed, and an interrupted copy resumes (--partial). Existing files on the
# server are never deleted (no --delete). node_modules is left out: run `npm ci` on the server.
# Needs rsync on both ends (bootstrap.sh installs it on the server). Flags are limited to what Apple's openrsync
# (rsync 2.6.9 compatible) accepts.
set -euo pipefail

HOST=""
DEST="hyperframes-student-kit"
DRY=0
PRINT_ONLY=0
NO_MEMORY=0
ASSUME_YES=0
while [ $# -gt 0 ]; do
  case "$1" in
    --dest) DEST="${2:?--dest needs a directory}"; shift ;;
    --dry-run) DRY=1 ;;
    --print-only) PRINT_ONLY=1 ;;
    --no-memory) NO_MEMORY=1 ;;
    --yes) ASSUME_YES=1 ;;
    -h | --help) sed -n '2,17p' "$0"; exit 0 ;;
    -*) echo "unknown option: $1" >&2; exit 2 ;;
    *) [ -z "$HOST" ] && HOST="$1" || { echo "unexpected argument: $1" >&2; exit 2; } ;;
  esac
  shift
done
[ -n "$HOST" ] || { echo "usage: push.sh user@host [options]" >&2; exit 2; }

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
SSH=(ssh -o ServerAliveInterval=30 -o ServerAliveCountMax=6)
RSYNC=(rsync -aH --partial --partial-dir=.rsync-partial --progress --stats --human-readable --timeout=120
  -e "ssh -o ServerAliveInterval=30 -o ServerAliveCountMax=6"
  --exclude=/node_modules/ --exclude=.DS_Store --exclude=.rsync-partial/)
[ "$DRY" = 1 ] && RSYNC+=(-n)

# Claude Code keys project memory by the absolute project path with "/" turned into "-".
claude_key() { printf '%s' "$1" | sed 's#/#-#g'; }
LOCAL_KEY="$(claude_key "$ROOT")"
LOCAL_MEMORY="$HOME/.claude/projects/$LOCAL_KEY/memory/"

if [ "$PRINT_ONLY" = 1 ]; then
  echo "${RSYNC[*]} $ROOT/ $HOST:$DEST/"
  echo "${SSH[*]} $HOST chmod 600 $DEST/.env"
  [ "$NO_MEMORY" = 1 ] || echo "rsync -a $LOCAL_MEMORY $HOST:.claude/projects/<remote-key>/memory/   (remote key = remote absolute path with / as -)"
  exit 0
fi

command -v rsync > /dev/null || { echo "rsync not found on this Mac" >&2; exit 1; }
echo "From:  $ROOT"
echo "To:    $HOST:$DEST"
echo "Size:  $(du -sh "$ROOT/video-projects" 2> /dev/null | cut -f1) of projects, plus code and .env (node_modules excluded)"
if [ "$DRY" = 0 ] && [ "$ASSUME_YES" = 0 ]; then
  echo "This copies .env (API keys) and private footage to $HOST."
  read -r -p "Continue? [y/N] " ans
  case "$ans" in y | Y | yes) ;; *) echo "aborted"; exit 1 ;; esac
fi

"${SSH[@]}" "$HOST" "mkdir -p '$DEST'"
"${RSYNC[@]}" "$ROOT/" "$HOST:$DEST/"

if [ "$DRY" = 1 ]; then echo "dry run only: nothing changed on the server"; exit 0; fi

"${SSH[@]}" "$HOST" "[ ! -f '$DEST/.env' ] || chmod 600 '$DEST/.env'"

if [ "$NO_MEMORY" = 0 ] && [ -d "$LOCAL_MEMORY" ]; then
  REMOTE_ABS="$("${SSH[@]}" "$HOST" "cd '$DEST' && pwd")"
  REMOTE_KEY="$(claude_key "$REMOTE_ABS")"
  "${SSH[@]}" "$HOST" "mkdir -p \"\$HOME/.claude/projects/$REMOTE_KEY/memory\""
  rsync -a -e "ssh -o ServerAliveInterval=30" "$LOCAL_MEMORY" "$HOST:.claude/projects/$REMOTE_KEY/memory/"
  echo "copied Claude Code memory notes to ~/.claude/projects/$REMOTE_KEY/memory/"
fi

cat << EOF

Copied. On the server:
  cd $DEST && npm ci && bash deploy/vps/verify.sh
EOF
