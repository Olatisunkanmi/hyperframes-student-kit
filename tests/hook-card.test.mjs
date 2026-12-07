import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { HOOK_PAIRS, resolvePair, parseHookCard, hookCardWarnings, hookFontPath, hookCardMarkup } from '../scripts/lib/hook-card.mjs';
import { TIKTOK_SAFE } from '../scripts/lib/builder/looks.mjs';

const root = resolve(import.meta.dirname, '..');
const brand = JSON.parse(readFileSync(join(root, 'brand/brand.json'), 'utf8'));
const src = (ref) => `font:${ref}`;
const markup = (text, pairId) => hookCardMarkup({ text, pairId, safe: TIKTOK_SAFE, amber: '#F5A623', src });

test('parseHookCard splits hero | accent and finds *emphasis*', () => {
  assert.deepEqual(parseHookCard('Post it | anyway'), { main: 'Post it', hero: 'Post it', accent: 'anyway', emphasis: [], words: 3 });
  const p = parseHookCard('Use these *fonts* for | talking heads');
  assert.equal(p.hero, 'Use these fonts for');
  assert.deepEqual(p.emphasis, ['fonts']);
  assert.equal(p.words, 6);
  assert.throws(() => parseHookCard('a | b | c'), /one "\|"/);
});

test('resolvePair rejects unknown ids and pairs without font files', () => {
  assert.equal(resolvePair(null), null);
  assert.equal(resolvePair('story-serif'), HOOK_PAIRS['story-serif']);
  assert.throws(() => resolvePair('comic-sans'), /unknown hookPair/);
  assert.throws(() => resolvePair('cinematic-title'), /Oswald/);
});

test('hookCardWarnings flags long cards, short timings, stray emphasis and long script lines', () => {
  assert.deepEqual(hookCardWarnings({ text: 'Your webhook retries | are wrong', pairId: 'brand-safe' }), []);
  assert.match(hookCardWarnings({ text: 'one two three four five six seven eight' })[0], /8 words/);
  assert.match(hookCardWarnings({ text: 'Ship it', seconds: 1 })[0], /at least 1.5s/);
  assert.match(hookCardWarnings({ text: 'Ship *it*', pairId: 'brand-safe' })[0], /talking-emphasis/);
  assert.match(hookCardWarnings({ text: '*a* *b*', pairId: 'talking-emphasis' })[0], /one word only/);
  assert.match(hookCardWarnings({ text: 'stop guessing every single day | now', pairId: 'script-statement' })[0], /script font/);
  assert.match(hookCardWarnings({ text: 'Ship it', look: 'brand' })[0], /ignored/);
  assert.deepEqual(hookCardWarnings({ text: '' }), []);
});

test('hookFontPath resolves brand and library fonts', () => {
  const dirs = { brandDir: '/b', libDir: '/l' };
  assert.equal(hookFontPath('brand:fonts/inter-400.woff2', dirs), '/b/fonts/inter-400.woff2');
  assert.equal(hookFontPath('lib:rubik-700.woff2', dirs), '/l/rubik-700.woff2');
  assert.throws(() => hookFontPath('lib:x.woff2', { brandDir: '/b' }), /textHooks.fonts/);
  assert.throws(() => hookFontPath('x.woff2', dirs), /bad font reference/);
});

test('no pair keeps the original glass card, last word amber, text escaped', () => {
  const { css, html } = markup('Fix <this> | now');
  assert.match(css, /Space Grotesk/);
  assert.match(css, /\.hw:last-child\{color:#F5A623\}/);
  assert.equal(html, '<div id="h"><div class="hc"><span class="hw">Fix</span><span class="hw">&lt;this&gt;</span><span class="hw">now</span></div></div>');
});

test('a two-font pair embeds both fonts and renders hero over accent', () => {
  const { css, html } = markup('Post it | anyway', 'editorial-serif');
  assert.match(css, /font-family:'Instrument Serif';font-style:italic;font-weight:400;src:url\('font:lib:instrument-serif-400-italic.woff2'\)/);
  assert.match(css, /font-family:'Hanken Grotesk';font-style:normal;font-weight:500/);
  assert.match(css, /top:260px/);
  assert.equal(html, '<div id="hbg"></div><div id="h"><div class="hh">Post it</div><div class="ha">anyway</div></div>');
  assert.doesNotMatch(markup('Post it', 'editorial-serif').html, /class="ha"/);
});

test('talking-emphasis colours the one *word* and the subline amber', () => {
  const { css, html } = markup('Use these *fonts* for | talking heads', 'talking-emphasis');
  assert.equal((css.match(/@font-face/g) || []).length, 3);
  assert.match(css, /\.he\{[^}]*font-weight:800[^}]*color:#F5A623\}/);
  assert.match(html, /Use these <span class="he">fonts<\/span> for/);
  assert.match(html, /<div class="ha">talking heads<\/div>/);
});

test('every renderable pair has its font files on disk', () => {
  const dirs = { brandDir: join(root, 'brand'), libDir: brand.textHooks?.fonts && join(root, brand.textHooks.fonts) };
  for (const [id, pair] of Object.entries(HOOK_PAIRS)) {
    for (const font of [pair.hero, pair.accent, pair.emphasis].filter((x) => x?.file)) {
      const path = hookFontPath(font.file, dirs);
      if (font.file.startsWith('lib:') && !existsSync(dirs.libDir ?? '')) continue; // library not on this machine
      assert.ok(existsSync(path), `${id}: missing ${path}`);
    }
  }
});

test('HOOK_PAIRS matches the pair library in FONT-PAIRING.md', (t) => {
  const guide = brand.textHooks?.guide && join(root, brand.textHooks.guide);
  if (!guide || !existsSync(guide)) return t.skip('font guide not on this machine');
  const yaml = readFileSync(guide, 'utf8').split('## 4. Pair library')[1].split('```yaml')[1].split('```')[0];
  const entries = yaml.split(/^- id: /m).slice(1).map((e) => ({ id: e.split('\n')[0].trim(), body: e }));
  assert.deepEqual(entries.map((e) => e.id).sort(), Object.keys(HOOK_PAIRS).sort());
  for (const { id, body } of entries) {
    for (const font of [HOOK_PAIRS[id].hero, HOOK_PAIRS[id].accent, HOOK_PAIRS[id].emphasis].filter((x) => x?.file)) {
      const file = font.file.slice(font.file.indexOf(':') + 1);
      assert.ok(body.includes(file.split('/').pop()), `${id}: ${file} is not in the guide`);
    }
  }
});
