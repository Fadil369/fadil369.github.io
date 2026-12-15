# BrainSAIT RCM Arabic Signable E-Card & Featured Section Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an interactive 3D-foldable Arabic signable e-card poster for the BrainSAIT برينسايت RCM Team in Riyadh that redirects signers to the WhatsApp group, and add a featured RCM section on `fadil369.github.io` linking directly to it.

**Architecture:** Author the interactive 3D poster e-card in `standalone/rcm/index.html` (Arabic RTL primary, with EN preview toggle) and `standalone/ar/rcm/index.html`, register `rcm` in `scripts/standalone.mjs` and `scripts/publish.mjs`, and add a featured `#rcm-featured` spotlight section to root `index.html` and `scripts/render-landing.mjs` (`/home/` and `/ar/`).

**Tech Stack:** Static HTML5, CSS 3D Transforms (`perspective` / `preserve-3d`), HTML5 Canvas (particle ambiance + smooth Bezier signature pad), Vanilla JS, Node `node:test`, Vite/publish pipeline, Playwright + `/browser` subagent.

**Spec:** `docs/superpowers/specs/2026-12-15-brainsait-rcm-ecard-design.md`

## Global Constraints
- Target WhatsApp URL verbatim: `https://chat.whatsapp.com/Dls4Uo0XKPCCvwHKPsVYGF?mode=gi_t`
- Target audience & branding: `BrainSAIT` + `برينسايت`, `RCM`, Riyadh Saudi Arabia (`الرياض` / `المملكة العربية السعودية`), covering all three pillars: reducing insurance rejections (`خفض مرفوضات التأمين`), increasing revenue (`زيادة الإيرادات والأرباح`), and staff training (`تدريب وتأهيل الكوادر`).
- Never glue Latin tokens onto Arabic characters without a space or `<bdi dir="ltr">` boundary.
- Preserve all invariants checked by `scripts/landing-resources.test.mjs` and `scripts/verify-published.mjs` (10 `.site-icon` atlas entries, zero legacy Unicode glyphs `✦◈⛨◎●▤◫✳⌂✧↓↗` in `index.html`, valid inline JS, matching `getElementById` IDs).

## Review Focus
- Opening the card then signing with an empty canvas / blank typed name must block submission and guide the user rather than redirecting with an empty signature.
- Both Draw mode (pointer/touch canvas strokes) and Type mode (Arabic or English name + optional clinic/hospital name) must count as valid signatures and render visibly on the card before redirecting.
- Mobile viewports (390px wide) must show the 3D cover, opened pop-up poster, signature pad, and featured section on `fadil369.github.io` with zero horizontal overflow (`scrollWidth <= clientWidth`).
- Re-visiting `/rcm/` after signing must restore the signed state cleanly without trapping the user in an immediate unwanted redirect loop (offer a "Re-open WhatsApp" / "Sign again" option instead).
- Root `index.html` language toggle (`AR` / `EN`) must switch `#rcm-featured` copy and link cleanly while keeping `landing-resources.test.mjs` passing.

---

### Task 1: RCM E-Card & Featured Section Contract Tests (RED)

**Files:**
- Create: `scripts/rcm-ecard.test.mjs`
- Modify: `package.json` (include `scripts/rcm-ecard.test.mjs` in `test` script if appropriate, or run via `node --test scripts/rcm-ecard.test.mjs`)

**Interfaces:**
- Produces: `scripts/rcm-ecard.test.mjs` asserting published `/rcm/index.html`, `/ar/rcm/index.html`, `/index.html`, `/home/index.html`, `/ar/index.html`, and `scripts/standalone.mjs` registrations.

- [ ] **Step 1: Write failing contract tests in `scripts/rcm-ecard.test.mjs`**
  Assert:
  1. `scripts/standalone.mjs` registers route `'rcm'`.
  2. `rcm/index.html` and `ar/rcm/index.html` exist, declare `lang="ar" dir="rtl"` by default, include `<meta name="bs-page" content="standalone">`, contain `BrainSAIT`, `برينسايت`, `الرياض`, the three RCM offer pillars (`خفض مرفوضات التأمين`, `زيادة الإيرادات`, `تدريب وتأهيل الكوادر`), the WhatsApp redirect URL `https://chat.whatsapp.com/Dls4Uo0XKPCCvwHKPsVYGF?mode=gi_t`, open/close/encore controls, draw & type signature controls, and valid inline JavaScript (`new Script(...)`).
  3. `index.html`, `home/index.html`, and `ar/index.html` contain `#rcm-featured` linking directly to `/rcm/` (or `/ar/rcm/`).
  4. Non-empty signature validation helper / logic is present so empty signatures do not redirect.

- [ ] **Step 2: Run test to verify it fails**
  Run: `node --test scripts/rcm-ecard.test.mjs`
  Expected: FAIL (`rcm/index.html` missing, `#rcm-featured` missing).

---

### Task 2: Build the Creative Arabic 3D Signable RCM Poster E-Card

**Files:**
- Create: `standalone/rcm/index.html`
- Create: `standalone/ar/rcm/index.html` (or share single Arabic-first source via `standalone.mjs` with bilingual toggle)
- Modify: `scripts/standalone.mjs` (add `'rcm'` entry to `STANDALONE`)

**Interfaces:**
- Consumes: `/assets/img/brain-mark.png`, Google Fonts (`Amiri`, `Aref Ruqaa`, `Almarai`, `Manrope`, `IBM Plex Mono`).
- Produces: Published `/rcm/index.html` and `/ar/rcm/index.html` via `node scripts/standalone.mjs`.

- [ ] **Step 1: Register `rcm` in `scripts/standalone.mjs`**
  Add `{ route: 'rcm', priority: 0.9, en: [...], ar: [...] }` to `STANDALONE`.
- [ ] **Step 2: Author `standalone/rcm/index.html` and `standalone/ar/rcm/index.html`**
  Implement:
  - Ambient particle/starfield canvas + warm theatrical lighting backdrop (`#031f17` -> `#02120e`) inspired by the emerald-and-gold Riyadh RCM poster and theatrical 3D signable e-card stage.
  - **Closed 3D Card Cover:** Embossed royal emerald & gold foil gatefold cover with Islamic geometric corner ornaments, BrainSAIT brain mark, crescent medical/growth crest, Arabic display title, and **"افتح البطاقة"** CTA.
  - **3D Open Pop-Up Poster:** Smooth 3D hinged reveal lifting the Riyadh skyline SVG (Kingdom Centre, Al Faisaliah, Majdoul), ECG heartbeat pulse, and rising gold revenue arrow in Z-depth; gold confetti celebration burst on open and on **"احتفال"**.
  - **Three Value Pillars:** Interactive emerald-gold glass/parchment cards for:
    1. خفض مرفوضات التأمين (NPHIES & pre-audit)
    2. زيادة الإيرادات والأرباح (Cash flow & collection velocity)
    3. تدريب وتأهيل الكوادر (Medical coding & RCM teams)
  - **Interactive Signable Ribbon & Studio:** Draw mode (`<canvas>` with quadratic Bezier smoothing, Gold Foil / Royal Emerald / Deep Navy inks, 3 stroke weights, undo & clear) + Type mode (live calligraphic preview + optional Riyadh hospital/clinic name).
  - **Confirm & WhatsApp Redirect:** Validates non-empty signature/name, stamps signed seal onto the card, persists state in `localStorage` (`brainsait_rcm_signed_v1`), displays toast/modal with 1.8s progress bar + direct WhatsApp anchor `https://chat.whatsapp.com/Dls4Uo0XKPCCvwHKPsVYGF?mode=gi_t`, and redirects automatically on first confirmation (showing persistent WhatsApp button + "Sign again" when revisited).
  - **Bilingual AR/EN preview toggle** (defaults to `ar` RTL on `/rcm/` and `/ar/rcm/`).
- [ ] **Step 3: Publish standalone pages and verify `standalone.mjs` + `rcm-ecard.test.mjs` RCM assertions**
  Run: `node scripts/standalone.mjs`

---

### Task 3: Add Featured RCM Section to `fadil369.github.io` & Run Full Verification

**Files:**
- Modify: `index.html` (add `#rcm-featured` CSS + markup between Hero and `#atlas`, plus header/atlas-adjacent visibility without altering the 10 `.site-icon` count or introducing banned glyphs)
- Modify: `scripts/render-landing.mjs` (add featured RCM section to `/home/` and `/ar/`)
- Modify: `scripts/publish.mjs` (include `'/rcm/'` in `enPages` so `sw.js` precaches `/rcm/` and `/ar/rcm/`)

**Interfaces:**
- Consumes: `/rcm/` and `/ar/rcm/` produced in Task 2.
- Produces: Updated `index.html`, `home/index.html`, `ar/index.html`, `sw.js`.

- [ ] **Step 1: Add `#rcm-featured` to `index.html`**
  Style in emerald & brushed gold harmoniously integrated into the dark Constellation design, with bilingual `.ar` / `.en` spans, inline Lucide `<svg aria-hidden="true">` icons, the 3 core pillars, and a primary CTA `<a href="/rcm/" data-href-ar="/ar/rcm/" data-href-en="/rcm/">` opening the poster card directly.
- [ ] **Step 2: Add featured RCM section to `scripts/render-landing.mjs` and register `/rcm/` in `scripts/publish.mjs`**
  Run `npm run landing`, `npm run build`, and `node scripts/publish.mjs`.
- [ ] **Step 3: Run full test & verification suite**
  Run: `npm test && node --test scripts/rcm-ecard.test.mjs && node scripts/verify-published.mjs`
  Expected: All tests PASS with 0 errors.
- [ ] **Step 4: Live preview & interactive end-to-end verification in `/browser`**
  Serve the site locally (`npx vite preview` or `python3 -m http.server` / `scripts/lib-serve.mjs`), invoke the `browser` subagent (`Model: "flash"`) to:
  1. Open `http://127.0.0.1:<port>/` and verify the new Featured RCM section renders cleanly on desktop & mobile, and clicking its CTA opens `/rcm/` (or `/ar/rcm/`) directly.
  2. Open the 3D card cover, verify the Arabic pop-up poster & 3 pillars render cleanly, sign on the card (draw/type), click confirm, and verify the WhatsApp redirect target `https://chat.whatsapp.com/Dls4Uo0XKPCCvwHKPsVYGF?mode=gi_t` is triggered/linked without console errors or horizontal overflow.
