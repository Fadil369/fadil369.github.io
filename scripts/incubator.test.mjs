import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('../incubator/index.html', import.meta.url), 'utf8');
const sitemap = readFileSync(new URL('../sitemap.xml', import.meta.url), 'utf8');
test('incubator page is framed as a proposal with honest limits', () => {
  assert.match(html, /Proposed program · not an awarded grant/);
  assert.match(html, /No organisations launched through this program yet/);
  assert.match(html, /nothing here means a grant has been awarded/);
  assert.match(html, /not a national identity root/);
  assert.doesNotMatch(html, /government[- ]endorsed program|officially (approved|endorsed)/i);
});
test('every English span has Arabic and Amharic twins', () => {
  const en = (html.match(/class="en"/g) || []).length;
  const ar = (html.match(/class="ar"/g) || []).length;
  const am = (html.match(/class="am"/g) || []).length;
  assert.equal(en, ar);
  assert.equal(en, am);
  assert.ok(en > 30);
  assert.match(html, /[\u1200-\u137F]/);
});
test('single h1, canonical, sitemap entry, no third-party scripts', () => {
  assert.equal((html.match(/<h1/g) || []).length, 1);
  assert.match(html, /rel="canonical" href="https:\/\/fadil369\.github\.io\/incubator\/"/);
  assert.match(sitemap, /fadil369\.github\.io\/incubator\//);
  assert.doesNotMatch(html, /<script[^>]+src="https?:/);
});
test('page stays general: no partner-specific (PNU) references', () => {
  assert.doesNotMatch(html, /pnu|princess nourah/i);
});
