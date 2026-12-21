// landing-resources.test.mjs — contract for the resource layer on the root constellation.
// Run: node --test scripts/landing-resources.test.mjs
//
// Guards:
//   1. The real BrainSAIT mark anchors the page (header, footer, constellation core).
//   2. Every Atlas, cluster, dossier, and agent icon is a clean SVG/img, never a legacy glyph.
//   3. The Vault agent names appear only as a non-linked internal capability layer.
//   4. The dossier ribbon links only reviewed public PDFs; sensitive files never enter the page.
//   5. PNU branding is removed, NMBD is live, and Arabic/English/Amharic are all supported.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const pagePath = join(root, 'index.html');
const html = existsSync(pagePath) ? readFileSync(pagePath, 'utf8') : '';
const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

const size = (rel) => existsSync(join(root, rel)) ? statSync(join(root, rel)).size : -1;
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
  entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)]);
const sizeLabel = (bytes) => bytes >= 1_000_000
  ? `${(bytes / 1_048_576).toFixed(1)} MB`
  : `${Math.ceil(bytes / 1024)} KB`;

test('the real BrainSAIT mark anchors header, footer, and constellation core', () => {
  assert.match(html, /<img[^>]+class="brand-mark-img"[^>]+src="\/assets\/img\/brain-mark\.png"/, 'header brand mark');
  assert.match(html, /<img[^>]+class="footer-mark"[^>]+src="\/assets\/img\/brain-mark\.png"/, 'footer mark');
  const core = html.slice(html.indexOf('class="core"'), html.indexOf('</g>', html.indexOf('class="core"')));
  assert.match(core, /class="core-brain"[^>]+href="\/assets\/img\/brain-mark\.png"/, 'brain watermark inside the constellation core');
  assert.match(core, /class="core-emblem-img"[^>]+href="\/assets\/img\/sudan-emblem\.webp"/, 'the Sudan emblem stays the central image');
  assert.ok(size('assets/img/brain-mark.png') > 1000, 'brain-mark.png exists');
});

test('every icon is a real inline SVG, never a legacy text glyph', () => {
  for (const glyph of ['✦', '◈', '⛨', '◎', '●', '▤', '◫', '✳', '⌂', '✧', '↓', '↗']) {
    assert.equal(html.includes(glyph), false, `legacy text glyph ${glyph} is gone`);
  }
  const blocks = (name) => [...html.matchAll(new RegExp(`<span class="${name}"[^>]*>([\\s\\S]*?)</span>`, 'g'))].map((m) => m[1]);
  const siteIcons = blocks('site-icon');
  assert.equal(siteIcons.length, 11, 'eleven atlas entries');
  for (const icon of siteIcons) assert.match(icon, /<(svg|img)\b/, 'atlas icon renders');
  for (const icon of siteIcons.filter((icon) => icon.includes('<svg'))) {
    assert.match(icon, /<svg[^>]*aria-hidden="true"/, 'atlas SVG is decorative');
  }
  for (const name of ['cluster-icon', 'dossier-icon']) {
    const icons = blocks(name);
    assert.ok(icons.length > 0, `${name} entries exist`);
    for (const icon of icons) assert.match(icon, /<svg[^>]*aria-hidden="true"/, `${name} renders a decorative SVG`);
  }
  const sigils = blocks('linc-sigil');
  assert.equal(sigils.length, 5, 'five agent sigils');
  for (const sigil of sigils) assert.match(sigil, /<svg[^>]*aria-hidden="true"/, 'agent sigil renders a decorative SVG');
});

test('the five Vault agents appear as a non-linked internal capability layer', () => {
  const section = html.slice(html.indexOf('id="lincs"'), html.indexOf('</section>', html.indexOf('id="lincs"')));
  assert.ok(section.length > 200, 'lincs section exists');
  assert.doesNotMatch(section, /<a[\s>]/i, 'Vault names are labels, not fabricated links');
  assert.match(section, /Internal capability layer/i);
  assert.match(section, /طبقة القدرات الداخلية/);
  assert.match(section, /role="list"/, 'ordered agent list keeps list semantics');
  const names = [...section.matchAll(/class="linc-name"[^>]*>([^<]+)</g)].map((m) => m[1].trim());
  assert.deepEqual(names, ['ClaimLinc', 'ClinicalLinc', 'MASTERLINC', 'RadioLinc', 'TTLINC'], 'exact agent sequence');
  assert.doesNotMatch(section, /linc-role/, 'no invented role glosses');
  assert.match(section, /No public links/i);
  assert.match(section, /بلا روابط عامة/);
  assert.doesNotMatch(section, /not indexed/i, 'no inaccurate indexing claim');
  assert.doesNotMatch(section, /غير مفهرسة/, 'no inaccurate Arabic indexing claim');
});

test('the dossier ribbon links only the three reviewed public PDFs', () => {
  const anchors = [...html.matchAll(/<a[^>]+data-dossier="([^"]+)"[\s\S]*?<\/a>/g)]
    .map((m) => ({ key: m[1], markup: m[0], tag: m[0].slice(0, m[0].indexOf('>') + 1) }));
  assert.equal(anchors.length, 3, 'exactly three dossier chips');
  const expected = new Map([
    ['bpr', '/assets/docs/bpr-overview.pdf'],
    ['training', '/assets/docs/training-portfolio.pdf'],
    ['dossier', '/assets/docs/annotated-dossier.pdf'],
  ]);
  assert.deepEqual(anchors.map((a) => a.key).sort(), [...expected.keys()].sort(), 'exact reviewed set, no duplicates');
  const files = new Map([
    ['bpr', 'assets/docs/bpr-overview.pdf'],
    ['training', 'assets/docs/training-portfolio.pdf'],
    ['dossier', 'assets/docs/annotated-dossier.pdf'],
  ]);
  for (const { key, markup, tag } of anchors) {
    assert.ok(expected.has(key), `unexpected dossier ${key}`);
    assert.ok(tag.includes(`href="${expected.get(key)}"`), `${key} target`);
    assert.match(tag, /target="_blank"/, `${key} opens in a new tab`);
    assert.match(tag, /rel="noopener"/, `${key} is isolated`);
    assert.match(markup, /class="sr-only"[\s\S]*opens in a new tab/i, `${key} announces the new tab`);
    assert.ok(markup.includes(`PDF · ${sizeLabel(size(files.get(key)))}`), `${key} size label matches the file`);
  }
  assert.ok(size('assets/docs/bpr-overview.pdf') > 1000, 'BPR PDF exists');
  assert.ok(size('assets/docs/annotated-dossier.pdf') > 1000, 'dossier PDF exists');
  assert.ok(size('assets/docs/training-portfolio.pdf') > 1000, 'training portfolio PDF exists in assets/docs');
});

test('constellation removes PNU, activates live NMBD, and includes Amharic', () => {
  assert.doesNotMatch(html, /\bpnu\b|princess nourah/i, 'no PNU references on the Constellation');
  assert.doesNotMatch(html, /is-held/, 'NMBD is live, no held card');
  assert.match(html, /href="https:\/\/fadil369\.github\.io\/NMBD\/(?:\?[^"]*)?"/, 'live NMBD link present');
  assert.match(html, /href="\/incubator\/(?:\?[^"]*)?"/, 'incubator link present');
  assert.match(html, /data-lang="am"/, 'Amharic switcher button present');
  assert.match(html, /[\u1200-\u137F]/, 'Ethiopic script present');
});

test('sensitive source documents never enter the public router', () => {
  const banned = [
    /company-profile/i,
    /passport/i,
    /IBAN/i,
    /Licence-5297/i,
    /SDAIA/i,
    /MISA/i,
    /National_Sovereign/i,
    /Motivation_Letter/i,
    /Research_Statement/i,
    /partnership-proposal/i,
  ];
  for (const re of banned) {
    assert.doesNotMatch(text, re, `visible text ${re}`);
    assert.doesNotMatch(html, re, `raw markup ${re}`);
  }
  const allowed = new Set(['/assets/docs/bpr-overview.pdf', '/assets/docs/training-portfolio.pdf', '/assets/docs/annotated-dossier.pdf']);
  for (const mention of html.matchAll(/[^"'()\s<>]+\.pdf\b/gi)) {
    assert.ok([...allowed].some((path) => mention[0].endsWith(path)), `unreviewed PDF reference: ${mention[0]}`);
  }
  assert.deepEqual(readdirSync(join(root, 'assets/docs')).sort(), ['annotated-dossier.pdf', 'bpr-overview.pdf', 'training-portfolio.pdf'], 'only reviewed PDFs live in assets/docs');
  for (const file of walk(join(root, 'assets'))) {
    const rel = relative(root, file);
    for (const re of banned) assert.doesNotMatch(rel, re, `asset filename ${re}`);
  }
});
