# Hooks playbook

Standing instructions for every agent that plans, writes, captions or edits the opening of a video (TikTok and
LinkedIn). Read it before choosing a hook type, writing a hook line or hook card, or building the first seconds of
an edit. It is built from measured sources (`research/`) and the user's decisions (`research/DECISIONS.md`); where
this file and a skill disagree about hooks, this file wins.

Related: on-screen hook text styling (fonts, sizes, placement) is in
`../text-hook-fonts/FONT-PAIRING.md`. Topic, voice and off-limit rules are in the
muse `config/profile-brief.md` and `config/tiktok-brief.md`.

| Section | Read it if you are... |
|---|---|
| 1-2 | everyone |
| 3-6 | planning slots, writing scripts, writing hook cards or post copy |
| 7-8 | editing (first frame, text on screen, sound) |
| 9 | everyone, before handing a hook on |
| 10 | strategy and planning (choosing and rating hook types) |

---

## 1. What a hook is

The hook is the first 1 to 3 seconds: the first frame, the first spoken line, the first text on screen and the first
sound. It has one job: make the viewer decide to stay. It does that with two things (source 03):

1. **Topic clarity**: the viewer knows what the video is about.
2. **On-target curiosity**: they believe it is for them and want what comes next.

The viewer's brain is only asking "stay or keep going?" (source 02). Give it clarity, a little surprise and a reason
to be curious, in that first second.

A hook is usually **2 to 3 short lines**: line 1 gives the topic, lines 2-3 add the contrast that makes it curious.
The best hooks do both in one line.

## 2. Non-negotiable rules

1. **Specific, never generic.** Name the thing: the tool, the system, the mistake, the number, the result, the time.
   A hook fails if it would still make sense on someone else's video. (User decision.)
2. **Topic by second 2.** The first spoken sentence names the topic. Nothing comes before it: no greeting, no "Hi,
   I'm Ola", no "so today", no "Part 3" recap. Those go after the hook, if at all. (Sources 01-03.)
3. **All four channels say the same thing.** The first frame, the spoken line, the hook card and the sound support one
   idea. If they disagree, the viewer leaves. (Source 02.)
4. **First person or "you" depends on the video type** (user decision):
   - Build-in-public documentary episodes may hook in the first person: "Day 12: I broke the invoice sync."
   - Tips, educational and how-to videos address the viewer as "you/your" and name a problem they already have.
5. **True and allowed.** The hook only promises what the video delivers. Never patient data, compliance claims
   (HIPAA, NDPR) that can't be proven, employer secrets or named criticism (profile brief off-limits).
6. **Voice.** Simple words, short sentences, active voice, about a 6th-grade reading level, no em dashes, no hype
   words ("insane", "crazy", "game-changer") unless the user said them.

## 3. Writing a hook: procedure

1. **Video type**: documentary episode, educational/tips, story, opinion, re-edit or clip. This sets rule 2.4.
2. **One-sentence topic** in plain words: what the viewer will get or see. If you can't write it, the video has no
   hook yet; go back to the script.
3. **Pain point or stake**: the viewer's problem (tips) or the build's problem (documentary).
4. **Hook type**: pick from section 4 (the slot's `hook_type` if the planner set one).
5. **Line 1 (clarity)**: the topic in as few words as possible, using the type's formula. 12 spoken words at most.
6. **Line 2-3 (contrast)**: A vs B (section 5). Skip if line 1 already carries the contrast.
7. **Hook card**: 7 words or fewer, the same promise as line 1, readable with the sound off (section 8).
8. **First frame**: what is on screen at 0.0 s (section 7). Writers put it in the script's first screen cue.
9. **Check** with section 9. Fix and recheck until it passes.
10. **Variants**: when the plan asks for hook variants, write 2-3 versions that differ in hook type or contrast, not
    just wording.

## 4. Hook types

Use these ids for `hook_type` everywhere (plans, ledger, scripts). The first six already exist in the TikTok plans;
`result_first` and `mistake` are new.

| id | Formula | Example (our niche) |
|---|---|---|
| `claim` | A specific, surprising statement of fact or opinion | "Most hospital EMRs go down at night, and nobody plans for it." |
| `myth_fix` | Common belief (A) is wrong; here is what works (B) | "Hospitals don't want cloud EMRs. They want ones that work offline." |
| `question` | A question the viewer already has, answered by the video | "Why does every hospital still keep paper files next to the EMR?" |
| `list` | [Number] [specific things] for [specific result] | "3 HL7 mistakes that break your patient transfers." |
| `story` | Start inside the moment of tension | "Day 12: the invoice sync sent the same bill twice." |
| `proverb` | A saying, then the topic in the same breath | "Health is wealth, but only if the records load. Here's why ours didn't." |
| `result_first` | Show or say the outcome, then promise the how | "This reconciliation job now runs in 4 minutes, not 2 hours. Here's the change." |
| `mistake` | Name the viewer's mistake directly | "You're storing payment webhooks wrong, and it costs you double charges." |

Type notes:
- `question` must be a real question the viewer has, never a quiz they can't answer ("Guess what happened?").
- `list` works best with a pinned title on screen for the whole video (section 8).
- `proverb` must reach the topic in the same sentence; a proverb alone is a delay.
- `story` (documentary) opens at the problem, not the backstory: the recap line comes after the hook.
- `result_first` needs real proof on screen (a screen recording, the number) in the first frame.

## 5. Making it curious: contrast

Curiosity comes from the distance between what the viewer believes or does now (A) and your alternative (B) that is
faster, better, cheaper or more surprising (source 03).

- **Stated contrast**: say both. "Most teams sync EMR data at midnight. We sync every 30 seconds, offline first."
- **Implied contrast**: say only B; A is what everyone already assumes. "This EMR keeps working with no internet."
- **Belief challenge**: name a common belief and gently contradict it, without clickbait (source 02).
- Numbers, timelines and named outcomes make contrast concrete: "in 4 minutes", "after 3 failed launches".

## 6. Stock openers (source 01): frames, not hooks

Proven opener lines, heavily used. Use one only as a frame filled with the specific topic in the same sentence.

| Stock frame | Filled (allowed) |
|---|---|
| Here's what no one told you. | "No one tells you HL7 messages arrive out of order." |
| You're doing this wrong. | "You're retrying payment webhooks wrong." |
| This changed everything for me. | "One offline-first rule fixed our EMR downtime." |
| [X] won't fix your [Y]. | "A faster server won't fix your slow EMR." |
| I almost didn't post this. | (documentary) "I almost didn't post this bug. It double-billed a demo clinic." |
| Watch this before you [X]. | "Watch this before you migrate patient records." |
| This is your sign to [X]. | "This is your sign to add idempotency keys today." |
| I wish someone told me this sooner. | "I wish I knew FHIR IDs aren't stable before migrating." |
| You need to hear this. | Never alone: always fill it or drop it. |

Never use a stock line by itself. If removing the stock words leaves no specific topic, rewrite.

## 7. The first frame and the first seconds (editors and writers)

Visuals stop the scroll faster than words (source 02). For the first frame and first 3 seconds, use one of:

- **Results first**: the outcome on screen at 0.0 s (the dashboard, the number, the working app).
- **Show, then explain**: hold or point at the thing (a screen, a device, a printout) before naming it.
- **Contrast / split screen**: before vs after, expected vs actual, paper file vs EMR.
- **Pattern break**: an unusual angle (top-down, low angle), a sudden move, or stillness while everything moves.
- **Face**: for talking heads, a clear, well-lit face with real expression, looking at the lens, no text over the
  mouth (the video kit's face-first rule).

Rules:
- **Freeze-frame test**: pause on frame 0. Does it make you feel curiosity, tension or interest? If not, change it.
  Never open on a black frame, a logo or a blank slide.
- Spoken line 1 starts by 0.3 s; the hook card is on screen by 0.6 s (source 01 timings).
- A documentary episode's first frame shows the real app (demo data) or the problem on screen, not the creator alone,
  when a screen recording exists.

## 8. Hook card (text on screen) and sound

Hook card (the on-screen headline):
- 7 words or fewer, one idea, the same promise as spoken line 1 (not a different joke). Readable muted.
- It may compress the line: spoken "You're retrying payment webhooks wrong" -> card "Your webhook retries are wrong".
- Styling: follow FONT-PAIRING.md (pair, size, safe zone). For `list` videos, pin the title for the whole video
  (e.g. "3 HL7 mistakes" on a highlighter box) so late arrivals know what they're watching.
- Captions are separate and follow the video kit's caption rules.

Sound (source 02):
- Music matches the message's mood: calm or curious for explainers, energetic only for energetic content.
- No music is better than the wrong music. A beat of silence can stand out in a loud feed.
- The voice is never buried under music in the first 3 seconds.

## 9. Hook check (run before handing on any hook)

A hook passes only if every answer is yes. Write the results next to the hook in the script or brief.

- [ ] **Specific:** would this hook be wrong on someone else's video? (It must be.)
- [ ] **No delay:** is the topic named in the first spoken sentence, with nothing before it?
- [ ] **No confusion:** read alone, can it only be understood one way? Simple words, active voice, 12 words or
      fewer per line?
- [ ] **Relevant:** tips/educational: does it say "you" and name a problem the viewer has? Documentary: is the
      build's problem clear?
- [ ] **Curious:** is there a contrast (A vs B, stated or implied) or an open question the video answers?
- [ ] **Aligned:** do the first frame, spoken line, hook card and sound all point at the same idea?
- [ ] **Freeze frame:** does frame 0 make someone feel something?
- [ ] **True and allowed:** does the video deliver it, with nothing off-limit?

## 10. Testing and learning

- Hook types are rated from the user's own flop/ok/hit ratings in the ledger (`tiktok-strategy`): 2+ hits and no
  flops = proven; 2+ flops = drop; aim for about 70% proven and 30% test.
- Record for every posted item: `hook_type`, the spoken line 1, the hook card, and the first-frame type
  (results_first, show_then_explain, contrast, pattern_break, face). This lets future plans learn which visuals work,
  not only which words.
- Hook variants of the same segment test one difference at a time (type, contrast or first frame) and are posted at
  least 2 days apart.
- When a hook type is proven, keep using it but keep it specific: a proven type with a generic line still fails.

## Sources

| # | Source | What it contributed |
|---|---|---|
| 01 | @kienobifilms TikTok "10 hooks that actually work" | Stock openers, pinned list title, highlighter card, timings |
| 02 | Kienobi Media YouTube "craft your best hook" | Four channels, alignment, freeze-frame test, visual hook menu, audio rules |
| 03 | Kallaway YouTube "hooks impossible to skip" (1.25M views) | Clarity + curiosity model, 4 mistakes, you/your, A vs B contrast |

Notes per source are in `research/`. To add a source: write `research/source-NN-<slug>.md` in the same format, then
update the sections it changes and this table. Record user decisions in `research/DECISIONS.md` first.
