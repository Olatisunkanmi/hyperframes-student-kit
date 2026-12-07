# Text-hook font pairing

Standing instructions for any agent that puts **hook text** on a video: the short on-screen headline that tells the
viewer why to keep watching ("Post it anyway", "Make it exist first"). Follow it every time, without re-deriving taste.

Scope: hook text and title overlays only. Burned-in **captions** (the running transcript) keep their own rules in the
video kit (`docs/EDITING-PLAYBOOK.md`, `brand/BRAND.md`); do not restyle captions with these pairs.

Sources (measured frame by frame, @kienobifilms on TikTok):
- 7709913849368988959 "font pairing" (11-19; 7.5K likes / 8.4K saves): the hero + accent rule and the first 3 pairs.
- 7708058434259668255 "fonts for every video type" (11-14; 7.5K likes / 9.5K saves): the video-type font sets
  (section 4b) and the single-font emphasis pattern (section 1b). Its advice: pick one set per video type and
  stick with it, so viewers recognise the reel before they see the face.

New pairs are added under "Pair library" with their source. Pairs marked `derived` were built here from a
recommended font set using the rules below; they were not shown as pairs in the source.

---

## 1. The one idea

Every hook is two parts set in two contrasting fonts:

- **Hero**: 1 to 4 words carrying the message. Big.
- **Accent**: 1 to 3 words that twist or complete it. Small, tucked right under the hero.

The two fonts must differ in **style class** (serif / sans / script / handwritten) AND in **size**. Either one can be
the expressive font: in the reference, the script is the hero in one pair and the accent in another. What never
changes is that one font performs and the other recedes.

| Hero | Accent | Reads as |
|---|---|---|
| **Post it** (big italic serif) | anyway (small clean sans) | confident, editorial |
| **Make it exist** (bold sans) | first (small handwriting) | personal, encouraging |
| **stop guessing** (big script) | start researching (small clean sans) | elegant, reflective |

## 1b. Second pattern: single-font emphasis

When a line will not split into hero + accent, or the video type is a talking-head reel, use ONE bold sans and
create the contrast with colour and a subline instead of a second font (measured from 7708058434259668255):

- Main line in white, bold sans, about 72 to 90 px: `Use these fonts for`.
- **One** emphasis word in the accent colour, one weight heavier and about 20% larger: `fonts`.
- Optional subline in the accent colour, same family, 40 to 50% of the main size: `cinematic videos`.
- Accent colour: warm yellow (#FFD21F) on footage; on brand work use amber, and only over navy or dark footage.
- Never emphasise more than one word per line, and never mix this with a second hook font in the same video.

## 1c. Third pattern: highlighter box (list titles)

For `list` hooks and any title pinned for the whole video (measured from @kienobifilms 7711760988952988959):

- The key phrase ("10 hooks") in heavy bold sans, black text on a solid yellow (#FFD21F) rounded box, padding about
  0.15em by 0.35em. The rest of the line ("that actually work") in white bold sans, same size, beside or below it.
- Pinned in the top band (y 250 to 450) for the whole video, so late arrivals know what they are watching.
- Font: the video type's sans (Rubik 800 for talking head, Switzer 800 otherwise; brand work: Space Grotesk on an
  amber box, which passes contrast for navy text on amber only, never white on amber).
- One highlighted phrase per title. Never combine with a second hook font.

## 2. Procedure (run in this order)

0. **Identify the video type** (cinematic, educational, talking head, storytelling, yapping) and look up its
   default pair in section 4b. For a series, reuse the pair already recorded for it.
1. **Split the line.** Hero = the claim or command. Accent = the qualifier, the "when", or the payoff.
   `"Post it anyway"` -> hero "Post it", accent "anyway". If the line will not split naturally, or it is over 7 words,
   do not force a pair: shorten the line, or set it in the hero font alone.
2. **Pick the tone** of the line: `confident`, `personal`, `elegant`, `bold`, `technical`, `cinematic`, `warm`, or `loud`.
3. **Pick the pair**: the video type's default (section 4b). Use tone only to choose between that type's
   alternatives, or when the type is unclear. On brand projects also apply section 6 (palette colours).
4. **Set sizes and layout** (section 3).
5. **Run the checklist** (section 7) on a rendered frame, not on the HTML.
6. **Record** the pair id and the hero/accent split in the project's `VERIFY.md`.

Within one video use **one pair** for every hook. Within a series use the same pair across episodes unless the user
asks for a change.

## 3. Size, layout, timing (1080 x 1920; scale proportionally for 1080 x 1350)

| Rule | Value |
|---|---|
| Hero size | 120 to 170 px for 1 to 3 words; never below 96 px |
| Accent size | 35 to 45% of the hero size; never below 44 px |
| Max text width | 860 px; break the hero onto two lines rather than shrink it below 96 px |
| Accent position | directly under the hero, aligned to the hero's right half or centre; gap 0 to 10% of hero size. A slight overlap with the hero's descenders is good: it reads as one designed unit |
| Vertical band | upper third, y 250 to 700, above the head. Never over the mouth or chin |
| Safe zone | nothing above y 200, below y 1520, or right of x 930 (TikTok UI) |
| Colour | white by default, with a soft shadow (`0 4px 24px rgba(0,0,0,.35)`). On a light background measure the pixels behind the text; if they are light, use the darkest palette colour or add a subtle dark gradient. Never white on light |
| Case | hero as written (title or sentence case); accent lower case; script fonts never all caps |
| On screen | at least 1.5 s, entering on the spoken anchor word |
| Entrance | hero first; accent 0.15 to 0.3 s later, or together. Simple fade or rise; no bouncy pops on scripts |

## 4. Pair library

`hero`/`accent` give the reference font and the free font to actually use (`use`, with its `file` in `fonts/`).
The paid reference fonts (Ivy Presto, Tempting) are not installed: always use the `use` font. Fonts marked
`embed: true` are NOT built into the HyperFrames renderer, which silently substitutes Inter for unknown families
(Helvetica is aliased to Inter, so never write `font-family: Helvetica`).

**How to embed:** copy the needed `.woff2` files from `fonts/` into `<project>/assets/text-hook-fonts/`, then paste
the matching rules from `fonts/fonts.css` into the composition `<style>` and use the family names exactly as written
there. Files are Latin-only subsets (English text). Never commit `switzer-*.woff2` to a public repo: its licence
forbids redistribution (project folders are gitignored, which is fine).

```yaml
- id: editorial-serif
  hero:   {font: "Ivy Presto Display Italic", license: paid, use: "Instrument Serif", style: italic, weight: 400, file: instrument-serif-400-italic.woff2, embed: true}
  accent: {font: "Helvetica", license: system, use: "Hanken Grotesk", weight: 500, file: hanken-grotesk-500.woff2, embed: true}
  contrast: italic serif vs neutral sans
  tone: [confident, bold]
  example: {hero: "Post it", accent: "anyway"}
  source: kienobifilms 7709913849368988959

- id: bold-handwritten
  hero:   {font: "Switzer Bold", license: "ITF Free Font License", use: "Switzer", weight: 700, file: switzer-700.woff2, embed: true, fallback: "Archivo Black (built in)"}
  accent: {font: "Shadows Into Light", license: OFL, use: "Shadows Into Light", weight: 400, file: shadows-into-light-400.woff2, embed: true}
  contrast: heavy geometric sans vs light handwriting
  tone: [personal, bold]
  example: {hero: "Make it exist", accent: "first"}
  source: kienobifilms 7709913849368988959

- id: script-statement
  hero:   {font: "Tempting", license: paid, use: "Great Vibes", weight: 400, file: great-vibes-400.woff2, embed: true, case: lower}
  accent: {font: "Inter", license: OFL, use: "Hanken Grotesk", weight: 500, file: hanken-grotesk-500.woff2, embed: true}
  contrast: flowing script vs plain sans
  tone: [elegant, personal]
  example: {hero: "stop guessing", accent: "start researching"}
  source: kienobifilms 7709913849368988959

- id: brand-safe
  hero:   {font: "Space Grotesk 700", license: OFL, file: "brand/fonts/space-grotesk-700.woff2", embed: true}
  accent: {font: "Inter 400", license: OFL, file: "brand/fonts/inter-400.woff2", embed: true}
  contrast: size and weight only (both sans; allowed because the brand fixes the fonts)
  tone: [technical, confident]
  example: {hero: "Ship it", accent: "then fix it"}
  source: video kit brand/BRAND.md

- id: cinematic-title
  derived: true
  hero:   {font: "Bodoni", license: varies, use: "Libre Bodoni", weight: 500, file: libre-bodoni-500.woff2, embed: true, case: title}
  accent: {font: "Oswald", license: OFL, use: "Oswald", weight: 400, built_in: true, case: upper, letter_spacing: 0.2em}
  contrast: high-contrast didone serif vs condensed caps (film-title look)
  tone: [cinematic, elegant]
  example: {hero: "The last shot", accent: "of the night"}
  source: derived from the cinematic set, 7708058434259668255

- id: story-serif
  derived: true
  hero:   {font: "Fraunces", license: OFL, use: "Fraunces", weight: 600, file: fraunces-600.woff2, embed: true}
  accent: {font: "SF Pro", license: "Apple only, never use", use: "Hanken Grotesk", weight: 400, file: hanken-grotesk-400.woff2, embed: true}
  contrast: soft warm serif vs plain sans
  tone: [warm, personal]
  example: {hero: "It started", accent: "with one bug"}
  source: derived from the storytelling set, 7708058434259668255

- id: loud-yap
  derived: true
  hero:   {font: "Bebas Neue", license: OFL, use: "Bebas Neue", weight: 400, file: bebas-neue-400.woff2, embed: true, case: upper}
  accent: {font: "Fredoka", license: OFL, use: "Fredoka", weight: 500, file: fredoka-500.woff2, embed: true, case: lower}
  contrast: tall condensed caps vs round friendly lower case
  tone: [loud, bold]
  example: {hero: "NOBODY TALKS ABOUT", accent: "this part"}
  source: derived from the yapping set, 7708058434259668255

- id: talking-emphasis
  pattern: single-font emphasis (section 1b)
  hero:   {font: "Rubik", license: OFL, use: "Rubik", weight: 700, file: rubik-700.woff2, embed: true}
  emphasis: {use: "Rubik", weight: 800, file: rubik-800.woff2, colour: "#FFD21F"}
  subline: {use: "Rubik", weight: 600, file: rubik-600.woff2, colour: "#FFD21F", size: "40-50% of main"}
  tone: [technical, confident]
  example: {main: "Use these fonts for", emphasis: "fonts", subline: "talking head reels"}
  source: measured, 7708058434259668255 (font swapped to Rubik from the talking-head set)
```

Tone lookup when several pairs match: `confident` -> editorial-serif, `personal` -> bold-handwritten,
`elegant` -> script-statement, `technical` -> brand-safe, `bold` -> bold-handwritten, `cinematic` -> cinematic-title,
`warm` -> story-serif, `loud` -> loud-yap.

## 4b. Video-type font sets

From 7708058434259668255. "Set shown" is exactly what the video recommends. "Use here" is what agents may actually
embed: free stand-ins for paid or restricted fonts, and no fonts the video kit bans
(`.claude/skills/hyperframes/references/typography.md` bans Inter, Roboto, Outfit, Poppins, Cinzel, EB Garamond,
Playfair Display for compositions; brand-safe's Inter is the only exception, because BRAND.md fixes it).

| Video type | Set shown | Use here | Default pair | Alternatives |
|---|---|---|---|---|
| Cinematic | Cinzel, Gotham, Bodoni, Oswald | Libre Bodoni, Oswald (built in), Montserrat (built in, for Gotham) | cinematic-title | editorial-serif |
| Educational | Inter, Roboto, Ivy Presto, Switzer | Instrument Serif (for Ivy Presto), Switzer | editorial-serif | bold-handwritten, brand-safe |
| Talking head | Rubik, Helvetica, Futura, Outfit | Rubik, Hanken Grotesk (for Helvetica) | talking-emphasis | bold-handwritten |
| Storytelling | SF Pro, Garamond, Caslon Pro, Fraunces | Fraunces, Hanken Grotesk (for SF Pro) | story-serif | script-statement |
| Yapping (casual rants) | Satoshi, Fredoka, Poppins, Bebas Neue | Bebas Neue, Fredoka | loud-yap | talking-emphasis |

Never embed SF Pro (Apple's licence limits it to Apple platforms), Gotham, Futura, Caslon Pro or Bodoni
commercial cuts unless the user supplies a licensed file.

## 5. Hard rules

- Two hook fonts at most, plus the caption font. Never a third hook font.
- Never two scripts or two handwritten fonts together. Never two neutral sans together (brand-safe is the only exception).
- Script and handwritten fonts: 4 words maximum, never all caps, never letter-spaced.
- The accent is never larger or heavier than the hero.
- The hero must be readable on a phone in under 1 second. If you hesitate reading it on a frame scaled to 360 px wide, it fails.
- The hook text says what the speaker says or means. Never invent a claim or a CTA the speaker did not make.

## 6. Brand work

This library is part of the brand (see the video kit's `brand/BRAND.md`, "Text hooks"). On brand projects
(LinkedIn episodes and anything else BRAND.md covers):

- **Hook text and title overlays** may use any pair in this library. Pick by tone as usual; **brand-safe** is the
  default when the tone is `technical` or nothing else fits.
- **Colours stay in the brand palette**: navy (#0A1628) text on paper/light footage, paper (#FFFFFF) text on navy or
  dark footage. The accent may be teal on paper (large text only) or amber on navy. Never amber text on paper.
- **Everything else stays on brand fonts**: captions (Inter SemiBold on the navy bar), lower-third, monogram, bumper,
  outro card and thumbnails keep Space Grotesk and Inter.
- Use one pair per video and the same pair across an episode series, recorded in `VERIFY.md`.

## 7. Pre-export checklist (on a rendered frame)

- [ ] Hero/accent split makes sense read aloud; one pair for the whole video
- [ ] Sizes within section 3; accent tucked under the hero, not floating
- [ ] Every `embed: true` font copied to `assets/text-hook-fonts/` and actually rendered (compare against a frame: no Inter fallback, no missing glyphs)
- [ ] Inside the safe zone; nothing over the mouth or chin, including the first second
- [ ] Contrast measured behind the text; no white on light
- [ ] On screen at least 1.5 s; readable at 360 px wide
- [ ] Pair id and split recorded in `VERIFY.md`

## 8. Adding a pair

When a new reference video is analysed, add an entry to section 4 with: both fonts, licence, a free `alt` if the
font is paid, the contrast in one line, tone, a real example, and the source (account + video id). Keep the id
short and descriptive. Do not delete pairs; mark retired ones `retired: true` with the reason.

## Fonts folder

`fonts/` holds the woff2 files for every `embed: true` font, `fonts/fonts.css` (ready @font-face rules) and
`fonts/LICENSES/` (licence texts). Only free-licence (OFL, ITF FFL) or user-supplied licensed files go there; add
the licence text with any new file.

| File | Family / weight | Licence | Source |
|---|---|---|---|
| instrument-serif-400-italic.woff2 | Instrument Serif italic 400 | OFL | Google Fonts via Fontsource |
| instrument-serif-400.woff2 | Instrument Serif 400 | OFL | Google Fonts via Fontsource |
| hanken-grotesk-400.woff2 / -500 | Hanken Grotesk 400 / 500 | OFL | Google Fonts via Fontsource |
| shadows-into-light-400.woff2 | Shadows Into Light 400 | OFL | Google Fonts via Fontsource |
| great-vibes-400.woff2 | Great Vibes 400 | OFL | Google Fonts via Fontsource |
| switzer-700.woff2 / -800 | Switzer 700 / 800 | ITF Free Font License (no redistribution) | Fontshare |
| libre-bodoni-500.woff2 | Libre Bodoni 500 | OFL | Google Fonts via Fontsource |
| fraunces-600.woff2 | Fraunces 600 | OFL | Google Fonts via Fontsource |
| bebas-neue-400.woff2 | Bebas Neue 400 | OFL | Google Fonts via Fontsource |
| fredoka-500.woff2 | Fredoka 500 | OFL | Google Fonts via Fontsource |
| rubik-600 / -700 / -800.woff2 | Rubik 600 / 700 / 800 | OFL | Google Fonts via Fontsource |

Brand-safe uses the kit's own `brand/fonts/` files; Archivo Black, Oswald and Montserrat are built into the renderer.
