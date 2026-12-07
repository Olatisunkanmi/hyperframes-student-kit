#!/usr/bin/env node
// capture-app: open one of the user's own apps in headless Chrome, walk a list of steps, and save screenshots and
// short screen recordings for a video, with a manifest that ties each capture to the script beat it illustrates.
//
//   node scripts/capture-app.mjs <capture.json> [--dry-run]
//
// capture.json (paths relative to the file):
// {
//   "base_url": "http://localhost:3000",
//   "viewport": "desktop | mobile",            desktop 1440x900 @2x, mobile 430x932 @3x
//   "out": "screens",
//   "login": { "path": "/login", "email_selector": "input[name=email]", "password_selector": "input[name=password]",
//              "submit_selector": "button[type=submit]", "email_env": "ROSTAR_DEMO_EMAIL", "password_env": "ROSTAR_DEMO_PASSWORD",
//              "wait_for": "selector shown after login" },                optional
//   "steps": [
//     { "do": "goto", "path": "/talents" },
//     { "do": "click", "selector": "a[href='/campaigns']" }  or  { "do": "click", "text": "New campaign" },
//     { "do": "fill", "selector": "input[name=title]", "value": "Demo campaign" },
//     { "do": "wait", "ms": 800 }  or  { "do": "wait_for", "selector": ".table" },
//     { "do": "scroll", "y": 600 },
//     { "do": "shot", "name": "talent-list", "beat": 2, "line": "the words this screen goes with", "full_page": false },
//     { "do": "record", "name": "create-invoice", "beat": 3, "line": "...", "steps": [ ...steps played while recording... ] }
//   ]
// }
//
// Safety: logs in only on a local or test host (localhost, 127.0.0.1, [::1], *.localhost, *.test, or a host with a
// staging/dev/test/qa/demo/preview label). Credentials come only from environment variables named in the file and are
// never written to disk or printed. Use demo or seeded data: never capture real client records.
// Needs: puppeteer-core + the cached headless Chrome (as make-clips), ffmpeg for recordings.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { homedir } from "node:os";
import { createRequire } from "node:module";
import { argv, env, exit } from "node:process";

const require = createRequire(import.meta.url);
const args = argv.slice(2);
if (!args.length || args.includes("--help")) { console.log("Usage: node scripts/capture-app.mjs <capture.json> [--dry-run]"); exit(args.length ? 0 : 1); }
const specPath = resolve(args[0]); const base = dirname(specPath);
const spec = JSON.parse(readFileSync(specPath, "utf8"));
const dry = args.includes("--dry-run");

const VIEWPORTS = { desktop: { width: 1440, height: 900, deviceScaleFactor: 2 }, mobile: { width: 430, height: 932, deviceScaleFactor: 3, isMobile: true, hasTouch: true } };
const vp = VIEWPORTS[spec.viewport ?? "desktop"]; if (!vp) throw new Error(`viewport must be desktop or mobile`);
if (!spec.base_url) throw new Error("base_url is required");
const url = new URL(spec.base_url);
const TEST_LABEL = /(^|[.-])(staging|stage|dev|test|qa|demo|preview|sandbox)([.-]|$)/i;
const localOrTest = ["localhost", "127.0.0.1", "[::1]", "::1"].includes(url.hostname) || /\.(localhost|test)$/.test(url.hostname) || TEST_LABEL.test(url.hostname.split(".").slice(0, -2).join("."));
if (spec.login && !localOrTest) throw new Error(`refusing to log in on ${url.hostname}: login is allowed only on a local or test host (use a demo/staging copy)`);
const outDir = resolve(base, spec.out ?? "screens"); mkdirSync(outDir, { recursive: true });

const steps = spec.steps ?? [];
const names = new Set();
(function check(list) { for (const s of list) {
  if (!["goto", "click", "fill", "wait", "wait_for", "scroll", "shot", "record"].includes(s.do)) throw new Error(`unknown step "${s.do}"`);
  if ((s.do === "shot" || s.do === "record")) { if (!s.name || names.has(s.name)) throw new Error(`step ${s.do} needs a unique name (${s.name})`); names.add(s.name); }
  if (s.do === "record") { if (!Array.isArray(s.steps) || !s.steps.length) throw new Error(`record ${s.name} needs steps`); check(s.steps); }
} })(steps);
if (dry) { console.log(`ok: ${steps.length} steps, ${names.size} captures, viewport ${spec.viewport ?? "desktop"}, login ${spec.login ? "yes (local/test host)" : "no"} -> ${outDir}`); exit(0); }

function chromePath() {
  const dirs = [join(homedir(), ".cache/puppeteer/chrome-headless-shell"), join(homedir(), ".cache/puppeteer/chrome"), join(homedir(), ".cache/hyperframes/chrome")];
  for (const d of dirs) if (existsSync(d)) { const f = spawnSync("find", [d, "-type", "f", "(", "-name", "chrome-headless-shell", "-o", "-name", "Google Chrome for Testing", ")"], { encoding: "utf8" }).stdout.split("\n").filter(Boolean); if (f.length) return f[0]; }
  throw new Error("no cached headless Chrome found (run `npx hyperframes doctor`)");
}

const puppeteer = require("puppeteer-core");
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ["--no-sandbox"] });
const page = await browser.newPage(); await page.setViewport(vp);
const manifest = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const go = (p) => page.goto(new URL(p, spec.base_url).href, { waitUntil: "networkidle2", timeout: 30000 });

async function run(s) {
  switch (s.do) {
    case "goto": await go(s.path); break;
    case "click":
      if (s.selector) await page.click(s.selector);
      else { const h = await page.evaluateHandle((t) => [...document.querySelectorAll("a,button,[role=button],[role=tab],li,span")].find((e) => e.textContent.trim() === t), s.text); const el = h.asElement(); if (!el) throw new Error(`click: no element with text "${s.text}"`); await el.click(); }
      await sleep(s.after_ms ?? 600); break;
    case "fill": await page.click(s.selector, { clickCount: 3 }); await page.type(s.selector, String(s.value), { delay: s.delay ?? 35 }); break;
    case "wait": await sleep(s.ms ?? 500); break;
    case "wait_for": await page.waitForSelector(s.selector, { timeout: s.timeout ?? 15000 }); break;
    case "scroll": await page.evaluate((y) => window.scrollBy({ top: y, behavior: "smooth" }), s.y ?? 600); await sleep(700); break;
    case "shot": { const file = join(outDir, `${s.name}.png`); await page.screenshot({ path: file, fullPage: !!s.full_page }); manifest.push({ name: s.name, kind: "image", file: `${s.name}.png`, beat: s.beat ?? null, line: s.line ?? null, url: page.url(), viewport: spec.viewport ?? "desktop" }); break; }
    case "record": {
      const file = join(outDir, `${s.name}.webm`);
      const rec = await page.screencast({ path: file });
      for (const x of s.steps) await run(x);
      await sleep(s.tail_ms ?? 800); await rec.stop();
      const mp4 = join(outDir, `${s.name}.mp4`);
      spawnSync("ffmpeg", ["-v", "error", "-y", "-i", file, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", "30", mp4]);
      manifest.push({ name: s.name, kind: "video", file: existsSync(mp4) ? `${s.name}.mp4` : `${s.name}.webm`, beat: s.beat ?? null, line: s.line ?? null, url: page.url(), viewport: spec.viewport ?? "desktop" });
      break;
    }
  }
}

let failed = null;
try {
  if (spec.login) {
    const L = spec.login; const email = env[L.email_env], pass = env[L.password_env];
    if (!email || !pass) throw new Error(`login needs environment variables ${L.email_env} and ${L.password_env} (values are never stored)`);
    await go(L.path); await page.type(L.email_selector, email); await page.type(L.password_selector, pass);
    await Promise.all([page.waitForNavigation({ waitUntil: "networkidle2", timeout: 30000 }).catch(() => {}), page.click(L.submit_selector)]);
    if (L.wait_for) await page.waitForSelector(L.wait_for, { timeout: 15000 });
  }
  for (const s of steps) await run(s);
} catch (e) { failed = e.message; }
await browser.close();
writeFileSync(join(outDir, "manifest.json"), JSON.stringify({ base_url: spec.base_url, captured_at: new Date().toISOString(), captures: manifest, error: failed }, null, 2));
const images = manifest.filter((m) => m.kind === "image").map((m) => join(outDir, m.file));
if (images.length) spawnSync("ffmpeg", ["-v", "error", "-y", ...images.flatMap((f) => ["-i", f]), "-filter_complex", images.map((_, i) => `[${i}:v]scale=480:-1,pad=480:ih+20:0:0:black[v${i}]`).join(";") + ";" + images.map((_, i) => `[v${i}]`).join("") + `vstack=inputs=${images.length}`, join(outDir, "contact-sheet.png")]);
console.log(`${failed ? "FAIL" : "ok  "} ${manifest.length} captures -> ${outDir}${failed ? `  (${failed})` : ""}`);
exit(failed ? 1 : 0);
