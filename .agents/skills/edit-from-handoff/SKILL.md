---
name: edit-from-handoff
description: Edit one raw talking-head video, or one TikTok item, from a handoff folder written by another tool (muse's linkedin-manager or tiktok-manager). Reads every setting from edit-brief.json (format, captions, brand pieces, sound, cuts, hook, review level), edits with this kit, and writes back the edited video, a transcript of the final cut and edit-result.json. An editing tool only - never writes post copy and never asks questions beyond the review level the brief sets. TikTok jobs (tiktok_main, tiktok_clips, slideshow) render 9x16 in the kit's "tiktok" look. Use when given a my-videos/<date>/ or my-videos/<date>/tiktok/<item>/ folder or told "edit from handoff".
---

# edit-from-handoff

A pure editing tool. Settings in, edited video and transcript out. Every decision about how the video should look was
made before this skill runs and is written in the brief. This skill carries it out with the kit's own runbook
(`studio-edit`) and reports back.

You may be a fresh session. Everything you need is in the handoff folder and this repo.

## Input

| Input | Required | Notes |
|---|---|---|
| `handoff_dir` | yes | Absolute path to the handoff folder, e.g. `/Users/olatisun/Desktop/muse/my-videos/2026-12-01/` |

The folder holds:
- `handoff.json`: what this video is (plan id, slot id, date, series week, pillar, hook, topic, status, history)
- `edit-brief.json` (or the newest `edit-brief.v<N>.json`): the settings for this edit
- the raw take or takes named in the brief (`raw_videos`, any number of files, in playing order)
- `script.md`: the approved script, for context only

## edit-brief.json (what this skill reads)

```json
{
  "brief_version": 1,
  "job": "main | clips",
  "slot_id": "2026-12-01-1",
  "raw_videos": ["IMG_0001.mov", "IMG_0002.mov"],
  "format": "4x5 | 9x16 | both",
  "quality": "draft | standard | high",
  "review": "none | cuts | full",
  "transcriber": "elevenlabs | local",
  "captions": true,
  "brand": { "enabled": true, "bumper_seconds": 2, "outro_seconds": 2.5, "outro_text": "Follow for the build",
             "lower_third": true, "camera_push": true },
  "sound": "sfx+music | sfx | voice",
  "hook": "auto | <exact spoken words to open on>",
  "cut": { "silences": true, "fillers": true, "mistakes": true, "phrases": ["..."] },
  "name_fixes": { "misheard": "Right Spelling" },
  "clips": null,
  "written_by": "linkedin-manager",
  "written_at": "ISO time"
}
```

`clips` is used only when `job` is `clips` (see below). Older briefs with a single `raw_video` string are read as a
one-item `raw_videos` list.

## Fail-fast (before touching any media)

Stop and name each problem if: `handoff_dir` or the brief is missing; any field above is missing or has a value not
listed; `raw_videos` is empty or any listed take does not exist; `format` is not `4x5`, `9x16` or `both` (16:9 and 1:1 are not supported by
`scripts/build-video.mjs`); `hook` is exact words that do not appear in the transcript (checked after transcription);
or `edit-result.json` already reports `done` for the same `brief_version` (the edit is finished; a re-edit needs a new
brief version).

## Steps for `job: main`

1. **Log the start.** Write `edit-result.json` with `status: in_progress`, the `brief_version` and `started_at`. Append
   a history line to `handoff.json`: `{ "at": <time>, "where": "terminal", "step": "edit started", "by": "edit-from-handoff" }`.
2. **Project.** Slug `li-<slot_id>` (e.g. `li-2026-12-01-1`). If `video-projects/<slug>` exists, resume it
   (`node scripts/project-status.mjs <slug>`, read its `VERIFY.md`). Otherwise
   build the project's raw file from the takes, then scaffold:
   - one take: use it as is;
   - several takes: join them in `raw_videos` order into one file in the project (never in `handoff_dir`, never
     touching the takes). Use ffmpeg's concat demuxer with `-c copy` when every take has the same codec, size, frame
     rate and audio layout (check with ffprobe); otherwise re-encode all takes to the first take's size and frame rate.
     Check the joined duration equals the sum of the takes (within 0.5 s), and record the take boundaries in
     `VERIFY.md` so join checks look at them;
   - `node scripts/new-project.mjs <slug> --raw <joined or single file>` (it copies; no take is ever moved).
3. **Record the brief as decisions.** Write every brief setting into the project's `VERIFY.md` under "Decisions from
   the handoff brief", so `studio-edit` treats them as already answered. Do not ask the format or sound questions.
4. **Follow `studio-edit` steps 2 to 11, with these overrides:**
   - Transcribe with the brief's `transcriber`. ElevenLabs sends the audio to their service: that is the user's
     recorded choice in the brief, so do not ask again, but say it in the final report.
   - Silences, fillers and mistakes: run each only if its `cut` flag is true. Add every `cut.phrases` entry found in the
     transcript as a proposed cut (start at its first word, end after its last word, keep the 80 ms margin).
   - `name_fixes` go into `video.json` `nameFixes`.
   - **Cut approval** by `review`: `none` approves only clear silences, fillers, false starts and the brief's phrases
     (when unsure, keep the words and note it in `VERIFY.md`); `cuts` and `full` show the cut gate in this terminal.
   - **Hook**: `auto` follows `studio-edit` step 6 (a true line in the speaker's own words, starting on the claim's
     first word); exact words are used as given. Only `review: full` asks the user to approve the hook.
   - **Brand pieces in `video.json`**: `captions` from the brief; `lowerThird: false` when `brand.lower_third` is false;
     `camera: false` when `brand.camera_push` is false; `bumper` = `brand.bumper_seconds`; `outro.seconds` and
     `outro.text` from the brief. `brand.enabled: false` sets all of these off (bumper 0, outro 0).
   - **Build**: `--format 4x5` or `--format 9x16` (`both` = two builds); `--sfx` for `sfx+music` and `sfx`; `--music`
     for `sfx+music`. Always do the review stage and open every still yourself: that is a quality check, not a user gate.
   - **Render**: `review: full` renders a draft and waits for approval before the final; otherwise render once at the
     brief's `quality`. Always run `scripts/watch-render.mjs` on every render and fix face coverage, blank cards and
     flashes before reporting.
5. **Write the outputs into `handoff_dir`:**
   - `edited/<slot_id>-<format>.mp4` for each rendered format (copy; keep the kit's own render too).
   - `transcript.md`: the words of the FINAL video in playing order (hook first, then the body), plain text, built from
     the cleaned transcript after cuts. Removed lines must not appear. Mark the hook with a first line `Hook: ...`.
   - `edit-result.json` (schema below) with `status: done`.
6. **Log the finish.** Append a history line to `handoff.json`: `"step": "edit done"` (or `"edit failed"` with the
   reason). Do not change any other field in `handoff.json`.
7. **Session end.** `npm run stop`, and confirm nothing is left running.

If any step fails: set `edit-result.json` `status: failed` with `error`, log it in `handoff.json`, run `npm run stop`,
and stop. Never report a render you did not watch.

## `job: clips` (a later, separate brief)

`clips` holds `{ "source": "edited/<file>.mp4", "count": 3, "max_seconds": 45, "format": "4x5 | 9x16" }`. Use the
`clip-harvest` skill's selection and cutting steps only (no post copy, no reels unless the brief asks). Write the clips
to `edited/clips/` and list them in a separate `clips-result.json` with the same shape as `edit-result.json`.

## edit-result.json

```json
{
  "slot_id": "2026-12-01-1",
  "brief_version": 1,
  "job": "main",
  "status": "in_progress | done | failed",
  "outputs": [ { "format": "4x5", "path": "edited/2026-12-01-1-4x5.mp4", "duration_s": 0, "quality": "high" } ],
  "transcript_path": "transcript.md",
  "hook_text": "",
  "captions_burned": true,
  "brand_pieces": { "bumper": true, "outro": true, "lower_third": true, "camera_push": true },
  "cuts_applied": 0,
  "transcriber_used": "elevenlabs | local",
  "kit_project": "video-projects/li-2026-12-01-1",
  "verified": ["what was checked, e.g. watched every contact sheet"],
  "not_verified": ["what nobody has heard, e.g. music and effects"],
  "started_at": "",
  "finished_at": "",
  "error": null
}
```

## TikTok jobs (briefs written by tiktok-manager)

A TikTok item lives in `my-videos/<date>/tiktok/<item_id>/` and is the `handoff_dir`. Its `edit-brief.json` has
`"platform": "tiktok"`, `format` is always `9x16` and `look` is always `tiktok` (kit look in `scripts/lib/builder/looks.mjs`:
kallaway glass, 3-word captions with the spoken word lit amber, hook card, zoom cuts, TikTok safe zones; see
`docs/BUILDER.md`). `handoff.json` is the item's own state file, with the same append-only history rule.

Extra brief fields:

```json
{
  "platform": "tiktok",
  "job": "tiktok_main | tiktok_clips | slideshow",
  "item_id": "tt-2026-12-01-r",
  "source": "linkedin_takes | original_takes | slides",
  "raw_videos": ["../../IMG_0001.mov"],
  "target_seconds": [20, 45],
  "story": "hook_first | list | story | myth_fix",
  "hook_card": "7 words or fewer, or null",
  "motion": { "style": "kallaway", "density": "high | medium" },
  "clips": { "min": 5, "max": 25, "max_seconds": 45, "treatment_by_type": { "teaching": "animated", "list": "animated", "story": "light", "opinion": "light" } },
  "slides": "slides.json or null",
  "screens": "screens/manifest.json or null",
  "series": { "id": "rostar", "name": "Building Rostar", "part": 4 },
  "recap_line": "one spoken line linking last time to today, or null",
  "pacing": { "max_gap_seconds": 0.25, "breath_seconds": 0.12 },
  "keep_pauses": [ { "near_words": "", "why": "" } ],
  "segment": null
}
```

`segment` (one part of a split video, chosen by muse's `tiktok-video-reader`):

```json
{ "part": 2, "of": 3, "from_words": "first 4 to 6 words", "to_words": "last 4 to 6 words",
  "approx_start": 74.2, "approx_end": 131.8, "recap_line": null }
```

Paths in `raw_videos` are relative to `handoff_dir` (a re-edit points at the LinkedIn takes two folders up). Fail fast,
as for `main`, if any field is missing or invalid, if `format` is not `9x16` or `look` is not `tiktok`.

**`tiktok_main`** (a documentary episode, a re-edit of a LinkedIn video, or a TikTok original). Same steps as `job: main`, with these changes:
- Project slug `tt-<item_id>`. Join and scaffold the takes the same way.
- **Segment:** when `segment` is set, keep only the words from `from_words` to `to_words` (find them in the cleaned
  transcript near `approx_start` / `approx_end`; the times come from a rougher transcript, so anchor on the words). If
  either anchor is not found, stop and report it; never guess the range. Hook, story and target apply inside the part.
  Hook card may carry "Part N of M". A `recap_line` that is not spoken in the take is shown as a small kallaway label
  ("Part 1: ...") for its first 2 seconds, never added as voice.
- **Pacing:** after silence and filler cuts, no pause between phrases is longer than `pacing.max_gap_seconds`; each cut
  keeps `breath_seconds` of room so speech never sounds clipped. Pauses listed in `keep_pauses` (anchored on the words
  before them) are kept as they are. Check the joins with `scripts/audio-joins.mjs`.
- `cut.phrases` from the brief are removed exactly; if removing one breaks a sentence, keep it and note it in `VERIFY.md`.
- Story: re-cut for TikTok, not a shorter LinkedIn cut. Open on the strongest true line in the speaker's own words
  (the first 1 to 2 seconds must make a viewer stay), cut to `target_seconds`, follow the brief's `story` shape, end on a
  payoff that closes the hook. Lines may be reordered; words are never changed or invented. The `short-form-edit` rules for
  the 3-second test and the payoff apply.
- `video.json`: `"look": "tiktok"`, `"hookCard": {"text": hook_card}` when given, `bumper` 0, `lowerThird` false, outro
  from the brief (short).
- Motion: write `beats.mjs` with cards from `style-library/02-kallaway` (registry ids `kallaway.*`), recoloured to the
  brand (navy canvas, amber pop, Space Grotesk/Inter). `density: high` = a card or callout at least every 6 to 8 s;
  `medium` = every 10 to 12 s. Cards stay inside the TikTok safe zones and never cover the face.
- **Screens (documentary episodes):** when `screens` is set, read its manifest (made by `scripts/capture-app.mjs`:
  each capture has `kind` image|video, `beat` and the spoken `line` it goes with). In `beats.mjs`, show every capture
  at its line (anchor on the line's first words in the cleaned transcript; if the line was cut, drop the capture and
  note it in `VERIFY.md`):
  - desktop captures: full-width "screen takeover" in a kallaway edge-lit frame (1000 px wide, inside the safe zone,
    top at about y 300), with the face kept visible below it or as a round face bubble when the screen needs the space;
  - mobile captures: a kallaway edge-lit phone frame beside or over the lower half, never over the mouth;
  - images: slow push (scale 1 to 1.06) and, when the line names a part of the screen, a kallaway label or highlight
    box drawn onto that region; recordings: a `<video>` clip (muted) from its start, trimmed to the line, at least 2.5 s;
  - hold each capture 2.5 to 6 s; never two captures at once; captions stay readable (move the caption pill above the
    frame if they collide).
  Copy the captures into the project's `assets/screens/`. Every capture used is listed in `VERIFY.md` with its time.
  If a capture shows anything that looks like real personal data, stop and report it; never render it.
- **Part and recap:** when `series` is set, the hook card may carry "Part N"; the recap line, if spoken, gets a small
  kallaway label "Last time" for its duration.
- Build `--format 9x16 --sfx --music` (per `sound`), review stage, render, `watch-render.mjs`. Output
  `edited/<item_id>.mp4`, `transcript.md`, `edit-result.json` as for `main`.

**`tiktok_clips`** (5 to 25 clips from a video's original takes). Follow `clip-harvest` steps 2 to 6:
- Find every standalone idea in the takes; between `clips.min` and `clips.max` clips, each at most `clips.max_seconds`.
  Say plainly when the footage holds fewer than `clips.min`; never pad.
- Tag each clip with a type (`teaching`, `list`, `story`, `opinion`, or another one-word type) and give it the treatment
  from `treatment_by_type` (an unknown type gets `light`):
  - `light`: `make-clips.mjs` with `"format": "9x16", "look": "tiktok"` and a per-clip `"hookCard"` (7 words or fewer,
    from the clip's own first line), plus `"hookPair": "talking-emphasis"` (FONT-PAIRING.md section 4b, talking-head
    takes) unless the brief names a pair. Card syntax and warnings: `clip-harvest` step 4.
  - `animated`: a small project per clip built with `build-video.mjs` in the tiktok look plus 1 to 3 kallaway cards.
- Outputs: `edited/clips/<slug>.mp4`, `edited/clips/<slug>-transcript.md` (the clip's words, first line `Hook: ...`), and
  `clips-result.json`: `{ "item_id", "status", "clips": [ { "slug", "path", "seconds", "type", "treatment", "hook_line",
  "hook_card", "joins" } ], "verified", "not_verified", "error" }`.

**`slideshow`** (a carousel turned into a video; TikTok photo posts do not work from this unverified app).
- Read `slides` (`[{ "headline", "body" }]`, from tiktok-post-copy). One full-screen kallaway card per slide (section card
  for the first, overview/list or stat cards after), 2.5 to 4 s each, glide transitions, music bed, no voice, 9x16.
- Build it as a HyperFrames composition in project `tt-<item_id>`, lint, render, watch. Output `edited/<item_id>.mp4`
  and `edit-result.json` (no `transcript.md`; write `slides-text.md` with the slide text instead).

All TikTok outputs: never publish or upload; the user posts through tiktok-manager.

## Rules

- Edit only. Never write LinkedIn captions, hashtags, post copy, carousel text or clips the brief did not ask for.
- Never ask a question the brief already answers. The only pauses allowed are the ones `review` sets.
- Inside `handoff_dir`, write only `edited/`, `transcript.md`, `edit-result.json` (or `clips-result.json`, `slides-text.md`) and history
  lines in `handoff.json`. Never touch `plan.json` or anything else outside the handoff folder in the other project.
- Preserve every raw take. Joining takes is this skill's job; never ask the user to join them first. Never publish, upload or message anyone. Never commit unless asked.
- All `studio-edit` rules still apply: face first, watch every render, be honest about what was not checked.
- Hook text, title cards and slide headlines follow `content-guides/text-hook-fonts/FONT-PAIRING.md` (pair, sizes, safe zone, checklist). Captions keep their own rules.
- The first 3 seconds (first frame, hook card wording, opening sound) follow `content-guides/hooks/HOOKS.md` sections 7-9; record the first-frame type in `edit-result.json` notes.
