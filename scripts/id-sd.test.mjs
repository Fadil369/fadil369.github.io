// id-sd.test.mjs — contract for the ID.SD showcase at /id/.
// Run: node --test scripts/id-sd.test.mjs
//
// Beyond structure, these tests guard two framing rules that must never regress:
//   1. ID.SD is a *proposed* initiative — not an operational national identity
//      system and not a government-endorsed platform.
//   2. BrainSAIT's IANA PEN root 1.3.6.1.4.1.61026 is BrainSAIT's organisational
//      namespace — it must never be presented as Sudan's national identity root.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const pagePath = join(root, 'id', 'index.html');
const html = existsSync(pagePath) ? readFileSync(pagePath, 'utf8') : '';
const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

function dictionary() {
  const m = html.match(/<script type="application\/json" id="idsd-i18n">([\s\S]*?)<\/script>/);
  assert.ok(m, 'page embeds its EN/AR dictionary as <script type="application/json" id="idsd-i18n">');
  return JSON.parse(m[1]);
}

test('/id/ is a real page, not the legacy redirect stub', () => {
  assert.ok(html.length > 5000, 'id/index.html exists and has content');
  assert.doesNotMatch(html, /http-equiv=["']refresh/i);
  assert.doesNotMatch(html, /<title>Moved<\/title>/);
  assert.match(html, /<html lang="en" dir="ltr"/);
  assert.match(html, /<title[^>]*>[^<]*ID\.SD[^<]*<\/title>/);
  assert.match(html, /<meta name="viewport"/);
  assert.match(html, /<meta name="description" content="[^"]{60,}"/);
});

test('publish.mjs no longer turns /id/ into a redirect on the next deploy', () => {
  const publish = readFileSync(join(root, 'scripts', 'publish.mjs'), 'utf8');
  const legacy = publish.match(/const LEGACY = \{([\s\S]*?)\};/);
  assert.ok(legacy, 'LEGACY map still present');
  assert.doesNotMatch(legacy[1], /(^|[\s,{])id\s*:/, 'LEGACY must not map id');
});

test('canonical URL and social previews point at /id/', () => {
  assert.match(html, /<link rel="canonical" href="https:\/\/fadil369\.github\.io\/id\/">/);
  for (const p of ['og:title', 'og:description', 'og:url', 'og:type', 'og:image']) {
    assert.match(html, new RegExp(`<meta property="${p}" content="[^"]+"`), p);
  }
  assert.match(html, /<meta name="twitter:card" content="summary_large_image">/);
  const img = html.match(/<meta property="og:image" content="https:\/\/fadil369\.github\.io(\/[^"]+)"/);
  assert.ok(img && existsSync(join(root, img[1])), 'og:image file exists in the repo');
});

test('all seven sections are present, in order, with exactly one h1', () => {
  const order = ['hero', 'why', 'ecosystem', 'architecture', 'governance', 'roadmap', 'participate'];
  let last = -1;
  for (const id of order) {
    const at = html.search(new RegExp(`<section[^>]*\\sid="${id}"`));
    assert.ok(at > last, `section #${id} present and after the previous one`);
    last = at;
  }
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
});

test('roadmap runs Research → Prototype → Partnerships → Pilot', () => {
  const steps = [...html.matchAll(/data-stage="([a-z]+)"/g)].map((m) => m[1]);
  assert.deepEqual(steps, ['research', 'prototype', 'partnerships', 'pilot']);
});

test('framed as a proposed initiative, in both languages, near the top', () => {
  assert.match(text, /proposed initiative/i);
  assert.match(text, /not an operational national identity system/i);
  assert.match(text, /not (a )?government-endorsed/i);
  const d = dictionary();
  assert.match(JSON.stringify(d.ar), /مبادرة مقترحة/);
  const hero = html.slice(html.search(/<section[^>]*id="hero"/), html.search(/<section[^>]*id="why"/));
  assert.match(hero, /proposed initiative/i, 'the disclaimer is visible in the hero, not buried in the footer');
});

test('no wording implies an official or operational national system', () => {
  const banned = [
    /\bofficial (national )?(identity|ID) (system|platform|authority)\b/i,
    /\b(endorsed|approved|authori[sz]ed) by the (government|state|ministry)\b/i,
    /\bget your (national )?ID\b/i,
    /\bapply (now|for your ID)\b/i,
  ];
  for (const re of banned) assert.doesNotMatch(text, re, String(re));
  // Every mention of a "national identity root" must be negated in the same breath.
  for (const m of text.matchAll(/national (identity )?root/gi)) {
    const before = text.slice(Math.max(0, m.index - 60), m.index);
    assert.match(before, /\bnot\b/i, `un-negated mention: "…${before}${m[0]}"`);
  }
});

test('BrainSAIT OID root is labelled as BrainSAIT’s namespace, never Sudan’s', () => {
  assert.match(html, /1\.3\.6\.1\.4\.1\.61026/);
  assert.match(text, /BrainSAIT['’]s (organi[sz]ational|registered) (OID )?namespace/i);
  assert.match(text, /(is|must) not (be presented as )?Sudan['’]s national identity root/i);
  assert.match(text, /authori[sz]ation from the appropriate Sudanese institutions/i);
  const d = dictionary();
  assert.match(JSON.stringify(d.ar), /ليس جذر الهوية الوطنية/);
});

test('every translatable string has Arabic and Amharic renderings (English lives in the DOM)', () => {
  const d = dictionary();
  const keys = [...html.matchAll(/data-i18n(?:-attr)?="([^"]+)"/g)].flatMap((m) => m[1].split(',').map((k) => k.split(':').pop().trim()));
  assert.ok(keys.length >= 60, `expected a fully translated page, found ${keys.length} keys`);
  for (const k of new Set(keys)) {
    assert.ok(typeof d.ar[k] === 'string' && d.ar[k].trim(), `ar.${k} missing`);
    // Product/standard names (e.g. "DV-Single") are intentionally shared across languages.
    const arProductName = /^[A-Za-z0-9][A-Za-z0-9._\-\/+]*$/.test(d.ar[k].trim());
    assert.ok(arProductName || /[\u0600-\u06FF]/.test(d.ar[k]), `ar.${k} is Arabic`);
    assert.ok(d.am && typeof d.am[k] === 'string' && d.am[k].trim(), `am.${k} missing`);
    const amProductName = /^[A-Za-z0-9][A-Za-z0-9._\-\/+]*$/.test(d.am[k].trim());
    assert.ok(amProductName || /[\u1200-\u137F]/.test(d.am[k]), `am.${k} is Amharic`);
  }
  assert.deepEqual(Object.keys(d.ar).filter((k) => !keys.includes(k)), [], 'no orphaned Arabic strings');
  assert.deepEqual(Object.keys(d.am).filter((k) => !keys.includes(k)), [], 'no orphaned Amharic strings');
  assert.match(JSON.stringify(d.am), /የቀረበ ተነሳሽነት/, 'Amharic framing says proposed initiative');
  assert.match(JSON.stringify(d.am), /የሱዳን ብሔራዊ የመታወቂያ ሥር አይደለም/, 'Amharic OID rule denies national identity root');
  assert.match(html, /href="https:\/\/fadil369\.github\.io\/NMBD\/"/, 'live NMBD link in footer constellation');
  assert.doesNotMatch(html, /con-soon/, 'NMBD is no longer marked soon');
  for (const [tag] of html.matchAll(/<[a-z0-9]+ [^>]*data-i18n="[^"]+"[^>]*>/g)) {
    const el = html.slice(html.indexOf(tag) + tag.length).split(/<\//)[0];
    assert.doesNotMatch(el, /<(?!br)[a-z]/i, `translatable element holds only text: ${tag}`);
  }
  assert.match(html, /bs-lang/, 'shares the site-wide language preference key');
});

test('static, dependency-free and safe to host on GitHub Pages', () => {
  assert.doesNotMatch(html, /<script[^>]+src="https?:/i, 'no third-party scripts');
  assert.doesNotMatch(html, /\b(fetch|XMLHttpRequest)\s*\(/, 'no backend calls');
  for (const [, href] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
    const p = join(root, href.endsWith('/') ? href + 'index.html' : href);
    assert.ok(existsSync(p), `internal link ${href} resolves`);
  }
  for (const [tag] of html.matchAll(/<a [^>]*target="_blank"[^>]*>/g)) assert.match(tag, /rel="[^"]*noopener/, tag);
  for (const [tag] of html.matchAll(/<img [^>]*>/g)) assert.match(tag, /\salt="/, tag);
});

test('sitemap lists /id/', () => {
  assert.match(readFileSync(join(root, 'sitemap.xml'), 'utf8'), /<loc>https:\/\/fadil369\.github\.io\/id\/<\/loc>/);
});

test('ARIA attribute values are well-formed (no stray whitespace)', () => {
  assert.doesNotMatch(html, /aria-[a-z]+="\s[^"]*"/, 'aria-* value starts with whitespace');
  assert.doesNotMatch(html, /aria-[a-z]+="[^"]*\s"/, 'aria-* value ends with whitespace');
});
