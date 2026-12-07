import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseDescription, summarize, renderSkillsTable, replaceBlock, collectSkills, START, END } from '../scripts/studio-foundation.mjs';

test('parseDescription reads plain, quoted and block descriptions', () => {
  assert.equal(parseDescription('---\nname: a\ndescription: Cuts silences. More.\n---\nbody'), 'Cuts silences. More.');
  assert.equal(parseDescription('---\nname: a\ndescription: "Agent 2: finds mistakes."\n---\n'), 'Agent 2: finds mistakes.');
  assert.equal(parseDescription('---\nname: a\ndescription: |\n  Line one\n  line two.\nother: x\n---\n'), 'Line one line two.');
  assert.equal(parseDescription('no frontmatter'), '');
});

test('summarize keeps the first sentence and caps the length', () => {
  assert.equal(summarize('Edit a vlog. Then render it.'), 'Edit a vlog.');
  assert.equal(summarize('x'.repeat(200), 20).length, 20);
});

test('renderSkillsTable lists fork skills first and escapes pipes', () => {
  const out = renderSkillsTable([
    { name: 'gsap', desc: 'Animation reference.', origin: 'upstream' },
    { name: 'studio-edit', desc: 'Runbook a | b.', origin: 'fork' },
  ]);
  assert.ok(out.startsWith(START) && out.endsWith(END));
  assert.match(out, /2 skills, 1 added on this fork\./);
  assert.ok(out.indexOf('studio-edit') < out.indexOf('gsap'));
  assert.match(out, /Runbook a \\\| b\./);
});

test('replaceBlock swaps only the marked block and refuses a doc without markers', () => {
  const doc = `# T\n\n${START}\nold\n${END}\n\n## Change log\nkeep`;
  const next = replaceBlock(doc, `${START}\nnew\n${END}`);
  assert.match(next, /new/);
  assert.doesNotMatch(next, /old/);
  assert.match(next, /## Change log\nkeep$/);
  assert.throws(() => replaceBlock('# no markers', 'x'), /markers/);
});

test('collectSkills marks skills missing from the upstream ref as fork, and rejects an unknown ref', () => {
  const root = mkdtempSync(join(tmpdir(), 'studio-foundation-'));
  const g = (...a) => spawnSync('git', ['-C', root, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { encoding: 'utf8' });
  const skill = (n) => { mkdirSync(join(root, '.claude/skills', n), { recursive: true }); writeFileSync(join(root, '.claude/skills', n, 'SKILL.md'), `---\nname: ${n}\ndescription: ${n} skill.\n---\n`); };
  g('init', '-q'); skill('old'); g('add', '.'); g('commit', '-qm', 'base'); g('branch', 'up');
  skill('new');
  const got = Object.fromEntries(collectSkills(root, 'up').map((s) => [s.name, s.origin]));
  assert.deepEqual(got, { new: 'fork', old: 'upstream' });
  assert.throws(() => collectSkills(root, 'no-such-ref'), /unknown ref/);
});
