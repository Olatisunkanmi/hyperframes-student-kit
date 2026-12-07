#!/usr/bin/env bash
# Parity check: re-render a project's draft on this server and compare it with the render you already
# reviewed on the Mac. Run ON the server from the repo root, after push.sh and verify.sh.
#
#   bash deploy/vps/compare-render.sh SLUG [--format 9x16] [--no-sfx]
#
# Why: the kit was built and reviewed on macOS. Linux Chrome can draw fonts and edges slightly differently, so
# "the same project renders the same here" has to be shown, not assumed. The Mac draft is copied to
# renders/<slug>-<format>-draft-mac.mp4, a new draft is rendered with tag "vps", and the two are compared with
# SSIM (1.0 = identical). Drafts are low-bitrate on purpose, so expect a little under 1.0 even for the same pixels.
# The render uses the review stamp that was copied with the project, so the stamp's own gate still applies.
set -euo pipefail
cd "$(dirname "$0")/../.."

SLUG=""
FORMAT="9x16"
SFX=(--sfx)
while [ $# -gt 0 ]; do
  case "$1" in
    --format) FORMAT="${2:?--format needs a value}"; shift ;;
    --no-sfx) SFX=() ;;
    -h | --help) sed -n '2,15p' "$0"; exit 0 ;;
    -*) echo "unknown option: $1" >&2; exit 2 ;;
    *) SLUG="$1" ;;
  esac
  shift
done
[ -n "$SLUG" ] || { echo "usage: compare-render.sh SLUG [--format 9x16] [--no-sfx]" >&2; exit 2; }

P="video-projects/$SLUG"
MAC="$P/renders/$SLUG-$FORMAT-draft.mp4"
KEEP="$P/renders/$SLUG-$FORMAT-draft-mac.mp4"
NEW="$P/renders/$SLUG-$FORMAT-draft-vps.mp4"
[ -f "$MAC" ] || [ -f "$KEEP" ] || { echo "no Mac draft at $MAC: push the project first" >&2; exit 1; }
[ -f "$KEEP" ] || cp -p "$MAC" "$KEEP"

echo "== rendering on this server"
node scripts/build-video.mjs "$P" --format "$FORMAT" "${SFX[@]}" --stages render,check --tag vps
[ -f "$NEW" ] || { echo "expected render not found: $NEW" >&2; exit 1; }

dur() { ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "$1"; }
echo
echo "== comparison"
echo "  duration  mac $(dur "$KEEP") s   vps $(dur "$NEW") s"
ssim=$(ffmpeg -hide_banner -nostats -i "$NEW" -i "$KEEP" -lavfi ssim -f null - 2>&1 | sed -n 's/.*All:\([0-9.]*\).*/\1/p' | tail -1)
echo "  video SSIM (1.0 = identical): ${ssim:-n/a}"
for f in "$KEEP" "$NEW"; do
  lufs=$(ffmpeg -hide_banner -nostats -i "$f" -af ebur128=peak=true -f null - 2>&1 | sed -nE 's/^ *I: *(-?[0-9.]+) LUFS.*/\1/p' | tail -1)
  echo "  loudness  $(basename "$f"): ${lufs:-n/a} LUFS"
done

awk -v s="${ssim:-0}" 'BEGIN {
  if (s >= 0.97) print "\nparity: OK. The server render is visually the same as the Mac draft.";
  else if (s >= 0.90) print "\nparity: CLOSE but not the same. Open both and compare text edges, fonts and the caption stacks.";
  else print "\nparity: DIFFERENT. Do not trust server renders until this is explained (fonts, Chrome version, ffmpeg build).";
}'
