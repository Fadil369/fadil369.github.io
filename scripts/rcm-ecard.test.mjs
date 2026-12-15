// rcm-ecard.test.mjs — contract tests for the BrainSAIT RCM signable Arabic e-card
// poster (/rcm/ & /ar/rcm/) and the featured RCM section on fadil369.github.io.
// Run: node --test scripts/rcm-ecard.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
import { STANDALONE } from './standalone.mjs';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const WHATSAPP_URL = 'https://chat.whatsapp.com/Dls4Uo0XKPCCvwHKPsVYGF?mode=gi_t';

test('standalone registry includes the rcm route', () => {
  const entry = STANDALONE.find((item) => item.route === 'rcm');
  assert.ok(entry, 'STANDALONE registers rcm');
});

for (const route of ['rcm/index.html', 'ar/rcm/index.html']) {
  test(`${route} renders the Arabic BrainSAIT RCM signable e-card poster`, () => {
    const file = join(root, route);
    assert.ok(existsSync(file), `${route} exists`);
    const html = readFileSync(file, 'utf8');

    assert.match(html, /<meta name="bs-page" content="standalone">/, 'standalone metadata marker');
    assert.match(html, /<html[^>]*lang="ar"[^>]*dir="rtl"/, 'defaults to Arabic RTL');
    assert.ok(html.includes('BrainSAIT'), 'includes BrainSAIT brand');
    assert.ok(html.includes('برينسايت'), 'includes برينسايت Arabic brand');
    assert.ok(html.includes('الرياض'), 'targets Riyadh');
    assert.ok(html.includes('خفض مرفوضات التأمين'), 'covers insurance rejection reduction');
    assert.ok(html.includes('زيادة الإيرادات'), 'covers revenue growth');
    assert.ok(html.includes('تدريب وتأهيل الكوادر'), 'covers staff training');
    assert.ok(html.includes(WHATSAPP_URL), 'includes exact WhatsApp redirect link');

    // Interactive 3D cover & signing controls
    for (const id of ['openCardBtn', 'closeCardBtn', 'encoreBtn', 'sigCanvas', 'sigNameInput', 'sigFacilityInput', 'confirmSignBtn', 'clearSigBtn', 'undoSigBtn', 'redirectOverlay', 'whatsappDirectLink']) {
      assert.ok(html.includes(`id="${id}"`), `contains #${id}`);
    }

    // Valid inline JS
    for (const [, attrs, body] of [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\b[^>]*>/gi)]) {
      if (!body.trim() || /application\/ld\+json/.test(attrs)) continue;
      assert.doesNotThrow(() => new Script(body), 'inline script compiles cleanly');
    }

    // No glued Latin onto Arabic characters in visible text
    const visible = html
      .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ');
    assert.doesNotMatch(visible, /[\u0600-\u06FF][A-Za-z]|[A-Za-z][\u0600-\u06FF]/, 'Latin and Arabic words are separated');
  });
}

for (const landing of ['index.html', 'home/index.html', 'ar/index.html']) {
  test(`${landing} includes a featured RCM section opening the poster card directly`, () => {
    const file = join(root, landing);
    assert.ok(existsSync(file), `${landing} exists`);
    const html = readFileSync(file, 'utf8');
    assert.ok(html.includes('id="rcm-featured"'), `${landing} has #rcm-featured`);
    const section = html.slice(html.indexOf('id="rcm-featured"'), html.indexOf('</section>', html.indexOf('id="rcm-featured"')));
    assert.match(section, /href="\/(?:ar\/)?rcm\/"/, `${landing} links directly to the RCM poster card`);
    assert.ok(section.includes('BrainSAIT'), `${landing} names BrainSAIT`);
    assert.ok(section.includes('RCM'), `${landing} names RCM`);
  });
}
