import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

function read(rel) {
  return readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');
}

test('shared bs-lang.js passes syntax check and exposes core API', () => {
  execFileSync(process.execPath, ['--check', 'assets/i18n/bs-lang.js']);
  const js = read('assets/i18n/bs-lang.js');
  for (const sym of ['BrainSAITLang', 'PHRASES_AM', 'Noto Sans Ethiopic', 'propagateLinks', 'mountSwitcher', '__BS_NATIVE_I18N']) {
    assert.ok(js.includes(sym), `bs-lang.js missing ${sym}`);
  }
});

test('PNU references are removed from live pages and generalized to Frontier Impact Incubator', () => {
  const pages = [
    'index.html',
    'home/index.html',
    'ar/index.html',
    'incubator/index.html',
    'bilab/index.html',
    'id/index.html',
    'trust/index.html',
    'scripts/render-landing.mjs',
    'assets/bsnet/bsnet.js',
    'assets/bsnet/bsnet.css',
  ];
  const forbidden = [/(pnu\.edu\.sa|princess nourah)/i, /\u0627\u0644\u0623\u0645\u064a\u0631\u0629 \u0646\u0648\u0631\u0629/];
  for (const p of pages) {
    const content = read(p);
    for (const re of forbidden) {
      assert.equal(re.test(content), false, `Residual PNU string found in ${p}`);
    }
  }
  assert.ok(read('incubator/index.html').includes('Frontier Impact Incubator'));
  assert.ok(read('bilab/index.html').includes('/incubator/'));
});

test('legacy /pnu/ and /nmbd/ redirect stubs route cleanly', () => {
  for (const stub of ['pnu/index.html', 'pnu/v2/index.html']) {
    const html = read(stub);
    assert.match(html, /noindex/);
    assert.match(html, /\/incubator\//);
  }
  const nmbd = read('nmbd/index.html');
  assert.match(nmbd, /noindex/);
  assert.match(nmbd, /https:\/\/fadil369\.github\.io\/NMBD\//);
});

test('NMBD ecosystem links point to live https://fadil369.github.io/NMBD/', () => {
  for (const page of ['index.html', 'home/index.html', 'ar/index.html', 'id/index.html', 'bilab/index.html']) {
    const html = read(page);
    assert.ok(html.includes('https://fadil369.github.io/NMBD/'), `${page} missing live NMBD URL`);
  }
});

test('all root, static, standalone, and SPA pages include Ethiopic font + bs-lang.js and Amharic controls', () => {
  const allHtml = [
    'index.html',
    'home/index.html',
    'ar/index.html',
    'id/index.html',
    'incubator/index.html',
    'bilab/index.html',
    'trust/index.html',
    'bos/index.html',
    'showcase/index.html',
    'offline/index.html',
    'ar/bos/index.html',
    'ar/showcase/index.html',
    'ar/offline/index.html',
    'bpr/index.html',
    'profile/index.html',
    'cv/index.html',
    'card/index.html',
  ];
  for (const page of allHtml) {
    assert.ok(existsSync(page), `Missing published HTML: ${page}`);
    const html = read(page);
    assert.ok(html.includes('/assets/i18n/bs-lang.js'), `${page} missing bs-lang.js`);
    assert.match(html, /Noto(\+| )Sans(\+| )Ethiopic/, `${page} missing Noto Sans Ethiopic font`);
  }

  for (const nativeSwitcher of ['index.html', 'home/index.html', 'ar/index.html', 'id/index.html', 'incubator/index.html', 'bilab/index.html', 'trust/index.html']) {
    const html = read(nativeSwitcher);
    assert.match(html, /አማ|langAmBtn|lang-am/, `${nativeSwitcher} missing Amharic switcher button`);
  }

  const profileHeader = read('src/components/ProfileHeader.tsx');
  assert.ok(profileHeader.includes('አማ'));
  assert.ok(profileHeader.includes('التبديل إلى العربية'));

  const localeTs = read('src/lib/locale.ts');
  assert.ok(localeTs.includes("export type Lang = 'ar' | 'en' | 'am'"));
  const spaI18n = read('src/i18n.tsx');
  assert.ok(spaI18n.includes('am: {'));
});

test('service worker precaches bs-lang.js and BPR CSP permits Google Fonts fetch', () => {
  const sw = read('sw.js');
  assert.ok(sw.includes('/assets/i18n/bs-lang.js'), 'sw.js must precache /assets/i18n/bs-lang.js');
  const bpr = read('bpr/index.html');
  assert.match(bpr, /connect-src[^"]*https:\/\/fonts\.googleapis\.com[^"]*https:\/\/fonts\.gstatic\.com/);
});
