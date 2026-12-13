// landing-resources.test.mjs — contract for the resource layer on the root constellation.
// Run: node --test scripts/landing-resources.test.mjs
//
// Guards three rules:
//   1. The real BrainSAIT mark anchors the page (header, footer, constellation core).
//   2. The Vault agent names appear only as a non-linked internal capability layer.
//   3. The dossier ribbon links only reviewed public PDFs; sensitive files never enter the page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const pagePath = join(root, 'index.html');
const html = existsSync(pagePath) ? readFileSync(pagePath, 'utf8') : '';
const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

const size = (rel) => existsSync(join(root, rel)) ? statSync(join(root, rel)).size : -1;

test('the real BrainSAIT mark anchors header, footer, and constellation core', () => {
  assert.match(html, /<img[^>]+class="brand-mark-img"[^>]+src="\/assets\/img\/brain-mark\.png"/, 'header brand mark');
  assert.match(html, /<img[^>]+class="footer-mark"[^>]+src="\/assets\/img\/brain-mark\.png"/, 'footer mark');
  const core = html.slice(html.indexOf('class="core"'), html.indexOf('</g>', html.indexOf('class="core"')));
  assert.match(core, /class="core-brain"[^>]+href="\/assets\/img\/brain-mark\.png"/, 'brain watermark inside the constellation core');
  assert.match(core, /class="core-emblem-img"[^>]+href="\/assets\/img\/sudan-emblem\.webp"/, 'the Sudan emblem stays the central image');
  assert.ok(size('assets/img/brain-mark.png') > 1000, 'brain-mark.png exists');
});

test('the five Vault agents appear as a non-linked internal capability layer', () => {
  for (const name of ['ClaimLinc', 'ClinicalLinc', 'MASTERLINC', 'RadioLinc', 'TTLINC']) {
    assert.match(text, new RegExp(`\\b${name}\\b`), `${name} present`);
  }
  const section = html.slice(html.indexOf('id="lincs"'), html.indexOf('</section>', html.indexOf('id="lincs"')));
  assert.ok(section.length > 200, 'lincs section exists');
  assert.doesNotMatch(section, /<a[\s>]/i, 'Vault names are labels, not fabricated links');
  assert.match(section, /Internal capability layer/i);
  assert.match(section, /طبقة القدرات الداخلية/);
});

test('the dossier ribbon links only the three reviewed public PDFs', () => {
  const chips = [...html.matchAll(/<a[^>]+data-dossier="([^"]+)"[^>]*>/g)].map((m) => m[0]);
  assert.equal(chips.length, 3, 'exactly three dossier chips');
  const expected = new Map([
    ['bpr', '/assets/docs/bpr-overview.pdf'],
    ['training', '/pnu/training-portfolio.pdf'],
    ['dossier', '/assets/docs/annotated-dossier.pdf'],
  ]);
  for (const tag of chips) {
    const key = tag.match(/data-dossier="([^"]+)"/)[1];
    assert.ok(expected.has(key), `unexpected dossier ${key}`);
    assert.match(tag, new RegExp(`href="${expected.get(key)}"`), `${key} target`);
    assert.match(tag, /target="_blank"/, `${key} opens in a new tab`);
    assert.match(tag, /rel="noopener"/, `${key} is isolated`);
  }
  assert.ok(size('assets/docs/bpr-overview.pdf') > 1000, 'BPR PDF exists');
  assert.ok(size('assets/docs/annotated-dossier.pdf') > 1000, 'dossier PDF exists');
  assert.ok(size('pnu/training-portfolio.pdf') > 1000, 'training portfolio is already hosted');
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
  for (const re of banned) assert.doesNotMatch(text, re, String(re));
});
