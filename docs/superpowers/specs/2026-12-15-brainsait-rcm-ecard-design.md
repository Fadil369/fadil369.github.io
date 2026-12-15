# BrainSAIT RCM Signable Arabic E-Card Poster & Featured Section Design

**Date:** 2026-12-15  
**Repo:** `/Users/fadil369/fadil369.github.io`  
**Status:** Approved by user

## Intent & Audience
Create a creative, interactive Arabic signable e-card poster for the **BrainSAIT برينسايت RCM Team** targeting hospitals, polyclinics, and medical complexes in **Riyadh, Saudi Arabia**, highlighting three core offerings:
1. **خفض مرفوضات التأمين** — Reducing insurance claim rejections via NPHIES pre-audit and deterministic denial prevention.
2. **زيادة الإيرادات والأرباح** — Accelerating cash flow, minimizing collection cycles, and maximizing net revenue.
3. **تدريب وتأهيل الكوادر** — Upskilling medical, coding, and RCM administrative teams on modern clinical coding and claim standards.

After opening the card and signing (drawing or typing their signature/facility name), visitors are redirected to the team's WhatsApp group:
`https://chat.whatsapp.com/Dls4Uo0XKPCCvwHKPsVYGF?mode=gi_t`

## Constraints & Integration Rules
- **Standalone architecture:** Publish at `/rcm/` (and `/ar/rcm/`) via `standalone/rcm/index.html` + `standalone/ar/rcm/index.html` and `scripts/standalone.mjs` so `verify-published.mjs` validates all metadata, inline JS syntax, and DOM IDs.
- **No external runtime fragility:** Self-contained 3D CSS perspective + HTML5 Canvas (particle ambiance + smooth Bezier signature pad) with Google Fonts (`Amiri`, `Aref Ruqaa`, `Almarai`, `Manrope`, `IBM Plex Mono`) and system font fallbacks. Works offline/in headless browsers without WebGL failure.
- **Typography:** Never glue Latin tokens (`BrainSAIT`, `RCM`, `NPHIES`) directly onto Arabic letters; separate with spaces or `<bdi dir="ltr">`.
- **Landing contracts:** Root `index.html` must continue passing `scripts/landing-resources.test.mjs` (10 `.site-icon` atlas items, no legacy Unicode glyphs `✦◈⛨◎●▤◫✳⌂✧↓↗`, inline Lucide SVGs only, reviewed PDFs unchanged).

## Architecture
1. **Arabic 3D Signable E-Card Poster (`/rcm/` and `/ar/rcm/`):**
   - **Stage 1 (Closed Embossed Cover):** Deep Saudi royal emerald (`#043326`–`#085c47`) and brushed gold (`#e9c46a`–`#f3d27c`) gatefold/folio cover with Arabesque geometric corner motifs, BrainSAIT emblem + crescent caduceus/growth mark, **"فريق إدارة دورة الإيرادات — BrainSAIT برينسايت"** title, and **"افتح البطاقة"** CTA.
   - **Stage 2 (3D Pop-Up Open Poster):** Hinged cover swings open in 3D space (`rotateY` / `rotateX`) revealing the Riyadh skyline silhouette (Kingdom Centre, Al Faisaliah, Majdoul) + medical ECG pulse + ascending gold revenue chart lifting forward in Z-depth, celebratory gold confetti particles, and the 3 value pillar cards.
   - **Stage 3 (Interactive Signable Ribbon & Pad):** Bottom parchment ribbon **"سجّل اهتمامك ووقّع شراكة النجاح اليوم"** opens/focuses the signature pad supporting **Draw mode** (smooth canvas strokes with gold foil, emerald, and deep navy ink + weight selector + undo/clear) and **Type mode** (live calligraphic Arabic/Latin signature + optional Riyadh hospital/clinic name).
   - **Stage 4 (Signed Stamp & WhatsApp Redirect):** Confirming validates a non-empty signature, stamps it onto the poster with a verified golden seal, saves state in `localStorage`, shows a countdown confirmation toast with a direct clickable fallback link, and navigates to `https://chat.whatsapp.com/Dls4Uo0XKPCCvwHKPsVYGF?mode=gi_t`.
   - Includes optional **AR / EN** preview toggle (defaulting to Arabic RTL), **Encore (احتفال)** confetti replay, and **Close (إغلاق)** to fold back to cover.
2. **Featured RCM Section on `fadil369.github.io`:**
   - Root `index.html`: Add `#rcm-featured` spotlight section prominently between Hero and `#atlas` (and nav/footer link if helpful) featuring the emerald/gold BrainSAIT RCM offer preview and direct CTA opening `/rcm/` (and `/ar/rcm/`). Uses custom `.rcm-*` classes and inline `<svg aria-hidden="true">` icons so `landing-resources.test.mjs` invariants stay 100% intact.
   - Launchpad generator (`scripts/render-landing.mjs`): Add matching featured RCM spotlight block to `/home/` and `/ar/`, then regenerate `home/index.html` and `ar/index.html`.
   - Service worker (`scripts/publish.mjs`): Include `/rcm/` and `/ar/rcm/` in `enPages` / `PRECACHE` / `APP_ROUTES` and re-run `publish.mjs` + `verify-published.mjs`.
