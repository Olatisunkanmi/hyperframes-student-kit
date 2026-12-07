# Herk Edit Kit: workspace guide

Turn a talking-head recording into an intentional edit using local HyperFrames
rendering, transcript-driven cuts, and reusable motion graphics.

## Runtime routing

`AGENTS.md` and `CLAUDE.md` contain the same standing guide. Keep them synchronized.
Claude Code uses `.claude/skills/`. Codex uses the generated `.agents/skills/`.
Edit canonical skills in `.claude/skills/`, then run `npm run sync:skills`.
Use `$edit-video` in Codex, `/edit-video` in Claude Code, or natural language.
Model and permission choices belong to the user; `.codex/config.toml` only adds
document loading defaults. Work locally unless the user requests subagents.

## Start and route

Read `README.md` for installation and `docs/WORKFLOW.md` for a complete edit.
Use `edit-video` to coordinate transcription, cuts, design, and verification.
For one stage, load the matching local skill:

| Need | Skill |
| --- | --- |
| A raw video to edit end to end, or resume a project (DEFAULT entry) | `studio-edit` |
| One raw video to main edit + clips + reels + punchline videos + draft post copy (gated, resumable) | `linkedin-pipeline` |
| Reels, Shorts, and short advertisements | `short-form-edit` |
| Motion-design showreels and brand reels cut to music | `motion-showreel` |
| A style pack measured from a reference TikTok, Reel, or Short | `style-from-reference` |
| A content-led short: treatments chosen per line (cards, acronym build, split screen, punch words, transitions) | `free-form` |
| B-roll-heavy vlogs from a folder of clips plus a voiceover | `vlog-edit` |
| Standalone short clips cut from a finished video's original recordings | `clip-harvest` |
| A handoff folder from muse (edit-brief.json) | `edit-from-handoff` |
| Commit and push; keep STUDIO-FOUNDATION.md current (every push) | `studio-ship` |
| Existing May Shorts example maintenance | `short-form-video` |
| New motion-graphics video from a brief | `make-a-video` |
| Website-inspired compositions | `website-to-hyperframes` |
| Full raw-video edit | `edit-video` |
| Silence removal | `cut-silences` |
| Retakes, false starts, or stutters | `cut-mistakes` |
| Narrative arc, persistent world, and visual callbacks | `video-storytelling` |
| Overlay beats, paper takeovers, and glass cards | `hyperframes-video-beats` |
| Select or extend styles and templates | `style-library` |
| HTML compositions and media timing | `hyperframes` |
| Preview, lint, and rendering | `hyperframes-cli` |
| Timeline animation | `gsap` |
| Install HyperFrames catalog blocks | `hyperframes-registry` |

Before a creative session read `MOTION_PHILOSOPHY.md` and the project's DESIGN.md.
The philosophy's fast sizzle pacing is a style reference. Give educational speech
room to breathe. The project brief controls pacing, palette, and typography.
Framework skill contracts override historical code recipes in the style guide.

## Studio mode: how a new raw video is handled

When the user hands over a raw video path, run `edit-video` end to end without
re-asking settled questions. Default pipeline: ffprobe the source, transcribe,
`cut-silences`, then `cut-mistakes` including `find-fillers.mjs` (um/uh and other
filler words), then plan and build motion graphics only where they clarify or
reinforce a spoken point (`video-storytelling`, `hyperframes-video-beats`),
then verify and render a draft. Show the filler and mistake cut list and the
beat sheet for approval before rendering. The user owns publishing.
Build with `node scripts/build-video.mjs <project> --format ...` (docs/BUILDER.md): it stops at a pre-render review; open
`review/prerender/<format>/REVIEW.md`, fix, then `--stages render,check` (render is blocked until reviewed). Per-video graphics live in
`<project>/beats.mjs`. Before building any NEW video, ask the platform/format with AskUserQuestion (LinkedIn 4:5 recommended, 9:16,
both, 16:9); never assume. Brand order: hook, 2 s monogram bumper, body, outro card (brand/BRAND.md).
Transcription: ElevenLabs Scribe (`scripts/transcribe-elevenlabs.mjs`) is the default and the
best for mistake detection. Free offline fallback: `scripts/transcribe-local.mjs` (whisper.cpp,
model in ~/.cache/whisper-cpp). OpenAI Whisper helper exists but needs account credit.
Confirm before uploading each new recording. Check the transcript contains um/uh before
trusting a zero filler count. Tools: `luts/` (grade), `scripts/sound-design.mjs` (opt-in sound design).
Brand: if `brand/BRAND.md` exists, read it before choosing colours, fonts, captions, or lower-thirds
(tokens in `brand/brand.json`, fonts in `brand/fonts`; Space Grotesk is NOT in the renderer's auto font list, so
embed with @font-face). Every count-up number needs counter sound (`scripts/lib/counter-ticks.mjs`).
Hook text and title overlays (not captions): before setting any, read `content-guides/text-hook-fonts/FONT-PAIRING.md`
and follow its procedure (hero + accent pair, sizes, safe zone, checklist); record the pair id in `VERIFY.md`. The library is brand-approved for hook text (palette colours only; see BRAND.md).
The first 3 seconds of every edit (first frame, hook card, opening sound) follow `content-guides/hooks/HOOKS.md` sections 7-9 (freeze-frame test, alignment).
Grade every video gently with `node scripts/grade-clean.mjs <project>` (open `--preview` first). Face first: no caption, panel, or lower-third
may cover the speaker's mouth or chin (tune `crop4x5Y`). After EVERY render run `node scripts/watch-render.mjs <render>` and open every
sheet before reporting; fix what you see. Drafts render at the default draft quality on purpose; the approved final renders `--quality high`.

## Stateless work and session end

Treat every request as a cold start: never rely on earlier conversation. State lives in files: this guide, `brand/BRAND.md`,
`docs/BUILDER.md`, the `studio-edit` skill, and each project's `video.json`, `assets/approved-cuts.json` and `VERIFY.md`.
`node scripts/project-status.mjs [project]` shows where any project stands and what comes next; record every user decision in the
project's `VERIFY.md`. Start a project with `node scripts/new-project.mjs <slug> --raw <video>`.

Before ending ANY session run `npm run stop` (`scripts/stop-services.mjs`): it stops every local process this repo started
(HyperFrames preview/render, headless Chrome, preview servers, ffmpeg, whisper) and touches nothing else. Claude Code also runs
it from a SessionEnd hook in `.claude/settings.json`; Codex has no such hook, so run it yourself. Never leave a preview server running.

## Workspace

Create a project with `npm run new-video -- my-video`. Keep source media, EDLs,
transcripts, compositions, and renders together under `video-projects/<slug>/`.
Run HyperFrames from that project's directory. The root `scripts/` utilities
accept paths from the working directory. `style-library/registry.json` indexes
cards; each style has a DESIGN.md, CSS tokens, and named text slots.
See `style-templates/README.md` for whole-scene templates.

Preserve raw files. Use a new output filename for each editing stage. Archive
obsolete work. Video projects, personal footage, transcripts, credentials, and
renders are gitignored. The 12 already-published projects are retained as teaching examples; new private
projects stay ignored. Do not treat existing public examples as permission to add
new personal footage. Never print secrets or copy private media into library examples.

## Editing and timing

Before choosing a transcription, asset-generation, or voiceover service, read
`docs/TOOLS-AND-API-KEYS.md` and check the user's provider choice and local setup.
ElevenLabs Scribe is Nate's default; honor requests for OpenAI Whisper, local
Whisper, or another provider. Normalize verified word timestamps for the cutting
tools. The included transcription script is ElevenLabs-only. Kie.ai is optional
and needs a configured integration and credits. Reuse existing transcripts and
assets; make any unapproved uploads or paid calls concrete before asking.

Cut silences first; use its edited video AND retimed transcript for cut-mistakes.
Review each mistake in context. Intentional repetition is not a mistake. Record
the reviewed decisions before applying them. If no cuts are needed, preserve the
input or use an empty cuts list. Never mix original timestamps with edited footage.

Load the relevant skills before changing HTML. Root compositions use a visible
div with id, data-composition-id, data-start, duration, width, and height. Timed
elements carry data-start, data-duration, and data-track-index; same-track clips
must not overlap. Visible timed divs use class="clip"; videos do not.
Mute videos and use sibling audio for the mix. Animate a non-timed video wrapper.
Register one synchronous paused GSAP timeline per composition in window.__timelines
using its exact composition ID. Keep finite timelines and explicit durations.
HyperFrames owns media playback. Use deterministic animation and local assets.

## Verification and approvals

Run `node scripts/preflight.mjs <project>` and HyperFrames lint. For anchored
sub-compositions, run `node scripts/validate-beat-sync.mjs <project>`; each beat
needs data-anchor with an exact transcript phrase. Enter between 0.2 seconds after
and 1.8 seconds before that word. Inline timelines require manual timing review.

Review Studio before draft rendering. Review the encoded draft, extract and
inspect hero frames and transition boundaries, and listen to the audio joins.
Check cropped faces, overflow, black flashes, readable labels, clipping, and A/V
sync. Resolve problems before the final render. Save evidence in VERIFY.md.
Use a Range-capable preview server for MP4 scrubbing (for example `npx serve`).

Honor approvals already provided. When review approval is missing, prepare the
concrete preview or cut proposal first. Never claim a lint result proves visual
quality. Only publish or upload a finished video when the user authorizes it.
Automated browser checks must be headless, with Pointer Lock and cursor capture
disabled; synthetic input must remain inside the virtual browser.

Audio is gated by scripts: `scripts/audio-master.mjs` (stereo, -16 LUFS) before the
composition, `preflight` fails a voice master outside -18..-14 LUFS, and
`scripts/audio-check.mjs` plus `scripts/audio-joins.mjs` run on every render. The agent
cannot hear: give the user the flagged join clips to audition and say what remains unheard.

For short-form edits, read `docs/SHORT-FORM.md` and `docs/EDITING-PLAYBOOK.md`
(Nate's measured house style and lessons), and use the plan and footage
validators. Structural checks supplement rendered video and audio review.
