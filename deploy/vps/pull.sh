#!/usr/bin/env bash
# Fetch finished renders from the server back to your Mac. Run from your Mac.
#
#   deploy/vps/pull.sh user@host SLUG [SLUG...] [--remote-dir DIR] [--to DIR]
#   deploy/vps/pull.sh user@host --all [--remote-dir DIR] [--to DIR]
#
#   SLUG          a project under video-projects/ (for example img-9405-orchestration)
#   --all         every project's renders/ folder
#   --remote-dir  the kit's folder on the server (default: hyperframes-student-kit)
#   --to DIR      local destination root (default: ~/Desktop/videos/vps), one folder per project
#
# Only renders/ is copied, and nothing is deleted on either side. Approved finals still go to ~/Desktop/videos
# yourself, after you have watched and listened to them.
set -euo pipefail

HOST=""
REMOTE="hyperframes-student-kit"
TO="$HOME/Desktop/videos/vps"
ALL=0
SLUGS=()
while [ $# -gt 0 ]; do
  case "$1" in
    --remote-dir) REMOTE="${2:?--remote-dir needs a directory}"; shift ;;
    --to) TO="${2:?--to needs a directory}"; shift ;;
    --all) ALL=1 ;;
    -h | --help) sed -n '2,14p' "$0"; exit 0 ;;
    -*) echo "unknown option: $1" >&2; exit 2 ;;
    *) if [ -z "$HOST" ]; then HOST="$1"; else SLUGS+=("$1"); fi ;;
  esac
  shift
done
[ -n "$HOST" ] || { echo "usage: pull.sh user@host SLUG... | --all" >&2; exit 2; }

SSH_E="ssh -o ServerAliveInterval=30 -o ServerAliveCountMax=6"
if [ "$ALL" = 1 ]; then
  while IFS= read -r s; do SLUGS+=("$s"); done < <($SSH_E "$HOST" "ls -1 '$REMOTE/video-projects'")
fi
[ "${#SLUGS[@]}" -gt 0 ] || { echo "no projects given (name slugs or use --all)" >&2; exit 2; }

for s in "${SLUGS[@]}"; do
  mkdir -p "$TO/$s"
  echo "== $s"
  rsync -aH --partial --progress --human-readable --timeout=120 -e "$SSH_E" \
    "$HOST:$REMOTE/video-projects/$s/renders/" "$TO/$s/" || echo "  (no renders/ for $s, skipped)"
done
echo "done: $TO"
