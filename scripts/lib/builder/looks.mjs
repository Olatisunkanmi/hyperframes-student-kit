// Looks: how the core pieces (captions, hook, camera) are dressed. video.json "look" picks one; default "brand".
//
//   brand   the LinkedIn house style: navy caption bar (3-4 words), monogram bumper, lower-third, slow camera push.
//   tiktok  short-form style built on style-library/02-kallaway ("aurora glass") with the brand fonts and amber:
//           - captions: 3-word groups in a frosted glass pill, big Space Grotesk, the word being spoken lights up
//             amber and pops; numbers/emphasis words stay amber
//           - hook card: the hook line as a glowing glass card at the top during the cold open (blur-to-sharp glide)
//           - camera: hook punch-in, then a zoom cut (instant 1.0 <-> 1.07) at a caption break about every 4.5 s
//           - safe zones for the TikTok app UI: nothing in the bottom 400 px or the right 150 px, nothing above y 200
//
// video.json for the tiktok look:
//   "look": "tiktok",
//   "hookCard": { "text": "Most EMRs fail before the first line of code" }   optional; default = the spoken hook words
//   "zoomCuts": true                                                        optional; default true
//   "capTop": 1300                                                         optional; caption y (keep it below the chin, above 1400)
// Without hookCard.text the card shows the spoken hook (max 12 words) and the captions stay off during the hook,
// so the same words never show twice. A short written headline (<= 7 words) reads better: pass one.
// Bumper, outro and lower-third still follow their own video.json settings (a TikTok brief normally sets bumper 0,
// lowerThird false and a short outro).

export const LOOKS = ["brand", "tiktok"];

export function lookOf(cfg) {
  const look = cfg.look ?? "brand";
  if (!LOOKS.includes(look)) throw new Error(`video.json: unknown look "${look}". Options: ${LOOKS.join(", ")}`);
  return look;
}

// TikTok safe area on a 1080x1920 frame (app UI covers the right rail, the bottom description and the top tabs).
export const TIKTOK_SAFE = { left: 60, right: 930, top: 200, bottom: 1520, capTop: 1300, hookTop: 230 };

export const TIKTOK_CAPTION_WORDS = 3;

export function tiktokCss({ C, cfg = {}, safe = TIKTOK_SAFE }) {
  const w = safe.right - safe.left;
  const capTop = Math.min(1400, cfg.capTop ?? safe.capTop);
  return `
/* ---- look: tiktok (kallaway aurora glass + brand amber) ---- */
#caps{left:${safe.left}px;width:${w}px;top:${capTop}px;height:260px}
/* no backdrop-filter on captions: one per group is dozens of heavy overlays, which can capture black frames */
.cgb{background:rgba(10,14,20,.74);border:1.5px solid rgba(255,255,255,.16);box-shadow:0 1px 0 rgba(255,255,255,.22) inset,0 18px 44px rgba(0,0,0,.45);border-radius:26px;padding:14px 30px 18px;color:#F0EEE9;font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:74px;line-height:1.08;letter-spacing:-.02em;text-align:center}
.cg .w{display:inline-block;white-space:nowrap;transform-origin:50% 70%;margin:0 .16em}
.cg .ac{color:${C.amber};text-shadow:0 0 22px rgba(245,166,35,.45)}
#hook{position:absolute;left:${safe.left}px;width:${w}px;top:${safe.hookTop}px;display:flex;justify-content:center}
#hook .hc{background:rgba(10,14,20,.66);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border:1.5px solid rgba(255,255,255,.18);box-shadow:0 1px 0 rgba(255,255,255,.25) inset,0 0 0 2px rgba(245,166,35,.35),0 24px 60px rgba(0,0,0,.5);border-radius:32px;padding:26px 36px 30px;text-align:center}
#hook .hw{display:inline-block;margin:0 .12em;font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:80px;line-height:1.04;letter-spacing:-.03em;color:#fff;text-shadow:0 0 26px rgba(255,255,255,.35)}
#hook .hw.ac{color:${C.amber};text-shadow:0 0 30px rgba(245,166,35,.6)}
#vzoom{position:absolute;inset:0;transform-origin:50% 40%}
`;
}

/** Hook card html: the given text, or the spoken hook words (max 9). The last word or any emphasis word is amber. */
export function tiktokHookHtml({ cfg, words, H, emph, normWord, r2 }) {
  const spoken = words.filter((w) => w.part === "hook").map((w) => w.text.replace(/[.,:!?]$/, ""));
  const text = (cfg.hookCard?.text ?? spoken.slice(0, 12).join(" ") + (spoken.length > 12 ? "..." : "")).trim();
  if (!text || !H) return "";
  const list = text.split(/\s+/);
  const spans = list.map((t, i) => `<span class="hw${emph.has(normWord(t)) || i === list.length - 1 ? " ac" : ""}">${t}</span>`).join(" ");
  return `  <div id="hook" class="clip" data-start="0" data-duration="${r2(Math.max(0.6, H))}" data-track-index="9"><div class="hc" id="hookc">${spans}</div></div>`;
}

/** GSAP for the tiktok look: hook card glide, word highlight, zoom cuts. Runs after the core caption tweens. */
export function tiktokJs({ hasHook, zoomCuts, amber }) {
  return `
// ---- look: tiktok ----
${hasHook ? `tl.from('#hookc',{opacity:0,y:-30,scale:.86,filter:'blur(14px)',duration:.5,ease:'back.out(1.5)'},0.02);
tl.from('#hookc .hw',{opacity:0,y:18,duration:.32,ease:'power3.out',stagger:.07},0.12);
tl.to('#hookc',{opacity:0,scale:.92,filter:'blur(10px)',duration:.25,ease:'power2.in'},Math.max(0.5,C.H-0.25));
tl.set('#hookc',{opacity:0},Math.max(0.75,C.H));` : "// no hook card"}
// word highlight: the spoken word lights amber and pops; emphasis words stay amber
C.capWords.forEach(function(g,gi){g.forEach(function(w,wi){var el='#cg-'+gi+' .w:nth-child('+(wi+1)+')';
 if(w[2]){tl.fromTo(el,{scale:1},{scale:1.12,duration:.09,ease:'power2.out'},w[0]);tl.to(el,{scale:1,duration:.12,ease:'power2.inOut'},w[1]);return;}
 tl.fromTo(el,{color:'#F0EEE9',scale:1},{color:'${amber}',scale:1.12,duration:.08,ease:'power2.out'},w[0]);
 tl.to(el,{color:'#F0EEE9',scale:1,duration:.1,ease:'power2.inOut'},w[1]);});});
// group entrance: pop from slightly small (overrides the core fade)
C.caps.forEach(function(c,i){tl.fromTo('#cg-'+i+' .cgb',{scale:.82},{scale:1,duration:.18,ease:'back.out(2)'},c[0]-0.02);});
${zoomCuts ? `// zoom cuts: instant punch at a caption break about every 4.5 s (after the hook)
(function(){var last=C.H,z=false;C.caps.forEach(function(c){if(c[0]<C.H+0.8||c[0]-last<4.5||c[0]>C.TOTAL-C.OUTRO-0.5)return;z=!z;tl.set('#vzoom',{scale:z?1.07:1},c[0]);last=c[0];});})();` : "// zoom cuts off"}
`;
}
