// Hook card for make-clips (look "tiktok"): the text-hook font pairs of FONT-PAIRING.md section 4, rendered into one
// transparent still. Card text: "hero | accent". For talking-emphasis: "main line with *one* word | subline".
// No pair = the original glass card in the brand display font, last word amber.
// Fonts: "lib:<file>" lives in the text-hook library (brand.json textHooks.fonts), "brand:<file>" under brand/.
// Keep HOOK_PAIRS in step with the guide; tests/hook-card.test.mjs checks ids and files against it.
import { join } from "node:path";

export const HOOK_MAX_WORDS = 7;
export const HOOK_MIN_SECONDS = 1.5;
export const HOOK_TOP = 260; // guide band y 250-700, above the head
const HERO_PX = 130, SINGLE_PX = 88, MIN_HERO_PX = 96;

const f = (family, weight, file, extra = {}) => ({ family, weight, file, style: "normal", ...extra });
export const HOOK_PAIRS = {
  "editorial-serif": { hero: f("Instrument Serif", 400, "lib:instrument-serif-400-italic.woff2", { style: "italic" }), accent: f("Hanken Grotesk", 500, "lib:hanken-grotesk-500.woff2") },
  "bold-handwritten": { hero: f("Switzer", 700, "lib:switzer-700.woff2"), accent: f("Shadows Into Light", 400, "lib:shadows-into-light-400.woff2", { script: true }) },
  "script-statement": { hero: f("Great Vibes", 400, "lib:great-vibes-400.woff2", { case: "lower", script: true }), accent: f("Hanken Grotesk", 500, "lib:hanken-grotesk-500.woff2") },
  "brand-safe": { hero: f("Space Grotesk", 700, "brand:fonts/space-grotesk-700.woff2"), accent: f("Inter", 400, "brand:fonts/inter-400.woff2") },
  // Oswald is built into the HyperFrames renderer only; make-clips renders in plain Chrome and has no file for it.
  "cinematic-title": { hero: f("Libre Bodoni", 500, "lib:libre-bodoni-500.woff2"), accent: f("Oswald", 400, null, { case: "upper", letterSpacing: "0.2em" }) },
  "story-serif": { hero: f("Fraunces", 600, "lib:fraunces-600.woff2"), accent: f("Hanken Grotesk", 400, "lib:hanken-grotesk-400.woff2") },
  "loud-yap": { hero: f("Bebas Neue", 400, "lib:bebas-neue-400.woff2", { case: "upper" }), accent: f("Fredoka", 500, "lib:fredoka-500.woff2", { case: "lower" }) },
  "talking-emphasis": { single: true, hero: f("Rubik", 700, "lib:rubik-700.woff2"), emphasis: f("Rubik", 800, "lib:rubik-800.woff2"), accent: f("Rubik", 600, "lib:rubik-600.woff2") },
};

/** Pair id -> pair, or null for the original card. Throws on unknown ids and pairs make-clips cannot render. */
export function resolvePair(id) {
  if (id == null) return null;
  const pair = HOOK_PAIRS[id];
  if (!pair) throw new Error(`unknown hookPair "${id}" (use one of: ${Object.keys(HOOK_PAIRS).join(", ")})`);
  const missing = ["hero", "accent", "emphasis"].map((k) => pair[k]).find((x) => x && !x.file);
  if (missing) throw new Error(`hookPair "${id}" needs ${missing.family}, which has no font file in the library; pick another pair`);
  return pair;
}

const EMPH = /\*(\S+?)\*/g;
/** "Use these *fonts* for | talking heads" -> { main, hero, accent, emphasis: ["fonts"], words: 6 } */
export function parseHookCard(text) {
  const [main, accent = "", ...rest] = String(text ?? "").split("|").map((s) => s.trim());
  if (rest.length) throw new Error(`hook card "${text}": use one "|" at most (hero | accent)`);
  const hero = main.replace(EMPH, "$1");
  const emphasis = [...main.matchAll(EMPH)].map((m) => m[1]);
  const words = `${hero} ${accent}`.split(/\s+/).filter(Boolean).length;
  return { main, hero, accent, emphasis, words };
}

/** Problems worth a warning (HOOKS.md section 8, FONT-PAIRING.md sections 1b, 3, 5). Never throws. */
export function hookCardWarnings({ text, pairId = null, seconds = 2.5, look = "tiktok" }) {
  if (!text) return [];
  if (look !== "tiktok") return [`hookCard is drawn only with look "tiktok"; ignored`];
  const p = parseHookCard(text), pair = HOOK_PAIRS[pairId] ?? null, out = [];
  if (p.words > HOOK_MAX_WORDS) out.push(`hook card has ${p.words} words; keep it to ${HOOK_MAX_WORDS} or fewer`);
  if (seconds < HOOK_MIN_SECONDS) out.push(`hook card is on screen ${seconds}s; give it at least ${HOOK_MIN_SECONDS}s`);
  if (p.emphasis.length > 1) out.push(`emphasise one word only (found ${p.emphasis.length})`);
  if (p.emphasis.length && !pair?.single) out.push(`*word* emphasis works only with hookPair "talking-emphasis"; shown as plain text`);
  for (const [part, words] of [["hero", p.hero], ["accent", p.accent]]) {
    if (pair?.[part]?.script && words.split(/\s+/).filter(Boolean).length > 4) out.push(`${part} is a script font: 4 words at most`);
  }
  return out;
}

/** Font reference -> absolute path. */
export function hookFontPath(ref, { brandDir, libDir }) {
  const [kind, file] = [ref.slice(0, ref.indexOf(":")), ref.slice(ref.indexOf(":") + 1)];
  if (kind === "brand") return join(brandDir, file);
  if (kind === "lib") { if (!libDir) throw new Error("brand.json textHooks.fonts is not set"); return join(libDir, file); }
  throw new Error(`bad font reference ${ref}`);
}

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const faceCss = (x, src) => `@font-face{font-family:'${x.family}';font-style:${x.style};font-weight:${x.weight};src:url('${src(x.file)}') format('woff2')}`;
const textCss = (x) => `font-family:'${x.family}',sans-serif;font-weight:${x.weight};font-style:${x.style};${x.case === "upper" ? "text-transform:uppercase;" : x.case === "lower" ? "text-transform:lowercase;" : ""}${x.letterSpacing ? `letter-spacing:${x.letterSpacing};` : ""}`;

/**
 * CSS and HTML for the hook still. `src(ref)` turns a font reference into a URL (make-clips inlines data URLs).
 * `safe` is TIKTOK_SAFE, `amber` the brand amber. Run HOOK_FIT in the page afterwards so long words never overflow.
 */
export function hookCardMarkup({ text, pairId = null, safe, amber, src }) {
  const pair = resolvePair(pairId), p = parseHookCard(text), w = safe.right - safe.left;
  if (!pair) {
    const words = `${p.hero} ${p.accent}`.split(/\s+/).filter(Boolean);
    return {
      css: `#h{position:absolute;left:${safe.left}px;width:${w}px;top:${safe.hookTop}px;display:flex;justify-content:center}
#h .hc{background:rgba(10,14,20,.7);border:1.5px solid rgba(255,255,255,.18);box-shadow:0 0 0 2px rgba(245,166,35,.35),0 24px 60px rgba(0,0,0,.5);border-radius:32px;padding:26px 36px 30px;text-align:center}
#h .hw{display:inline-block;margin:0 .12em;font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:80px;line-height:1.04;letter-spacing:-.03em;color:#fff}#h .hw:last-child{color:${amber}}`,
      html: `<div id="h"><div class="hc">${words.map((t) => `<span class="hw">${esc(t)}</span>`).join("")}</div></div>`,
    };
  }
  const fonts = [pair.hero, pair.accent, pair.emphasis].filter(Boolean);
  const faces = [...new Map(fonts.map((x) => [x.file, faceCss(x, src)])).values()].join("");
  const shadow = "text-shadow:0 4px 24px rgba(0,0,0,.35)";
  const size = pair.single ? SINGLE_PX : HERO_PX;
  const accentColour = pair.single ? amber : "#fff";
  const css = `${faces}
#hbg{position:absolute;left:0;top:0;width:100%;height:${HOOK_TOP + 640}px;background:linear-gradient(rgba(0,0,0,.38),rgba(0,0,0,0))}
#h{position:absolute;left:${safe.left}px;width:${w}px;top:${HOOK_TOP}px;display:flex;flex-direction:column;align-items:center;text-align:center;font-size:${size}px}
#h .hh{${textCss(pair.hero)}font-size:1em;line-height:1.02;color:#fff;max-width:860px;${shadow}}
#h .ha{${textCss(pair.accent)}font-size:max(44px,${pair.single ? ".45em" : ".4em"});line-height:1.1;color:${accentColour};margin-top:-.04em;max-width:860px;${shadow}}
${pair.emphasis ? `#h .he{${textCss(pair.emphasis)}font-size:1.2em;color:${amber}}` : ""}`;
  const heroHtml = pair.single ? esc(p.main).replace(EMPH, '<span class="he">$1</span>') : esc(p.hero);
  return { css, html: `<div id="hbg"></div><div id="h"><div class="hh">${heroHtml}</div>${p.accent ? `<div class="ha">${esc(p.accent)}</div>` : ""}</div>` };
}

/** Page script: shrink the card until no word overflows 860 px, never below 96 px (single-font cards: 66 px). */
export const HOOK_FIT = `(() => { const h = document.querySelector('#h'), hh = document.querySelector('#h .hh'); if (!h || !hh) return;
  let px = parseFloat(getComputedStyle(h).fontSize); const min = px < ${MIN_HERO_PX} ? 66 : ${MIN_HERO_PX};
  while (hh.scrollWidth > hh.clientWidth + 1 && px > min) { px -= 4; h.style.fontSize = px + 'px'; } })()`;
