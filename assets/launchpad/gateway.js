// gateway.js — progressive enhancement for the six-doors landing pages.
// Everything here is optional: the pages are fully readable without JavaScript.
// Theme and mobile-menu stay owned by landing.js; this module adds the
// door table, ?gs=1 embed mode, door-open wipe, 1–9 door jump and Ctrl+K palette.
(function () {
  'use strict';

  // ── route table (door order) ──────────────────────────────────────────────
  // Keep in sync with the door list rendered by the page shell.
  var ROUTES = [
    { path: '/', en: 'BrainSAIT home', ar: 'الصفحة الرئيسية', desc: { en: 'Healthcare, connected by trust.', ar: 'رعاية صحية، تربطها الثقة.' } },
    { path: '/profile/', en: 'Profile', ar: 'الملف المهني', desc: { en: 'Physician profile, credentials and verifiable record.', ar: 'ملف الممارس الطبيب، المؤهلات والسجل القابل للتحقق.' } },
    { path: '/cv/', en: 'CV', ar: 'السيرة الذاتية', desc: { en: 'Curriculum vitae and professional history.', ar: 'السيرة الذاتية والمسار المهني.' } },
    { path: '/card/', en: 'Contact card', ar: 'بطاقة التواصل', desc: { en: 'Digital contact card and printable two-sided card.', ar: 'بطاقة تواصل رقمية قابلة للطباعة.' } },
    { path: '/bpr/', en: 'BPR Registry', ar: 'سجل BPR', desc: { en: 'Provider identity, verification, transparency and FHIR infrastructure.', ar: 'هوية الممارسين، التحقق، الشفافية وبنية FHIR.' } },
    { path: '/bpr/verify/', en: 'Verify a credential', ar: 'تحقق من اعتماد', desc: { en: 'Check the signature, validity window and registry status on your device.', ar: 'افحص التوقيع ومدة الصلاحية وحالة السجل على جهازك.' } },
    { path: '/bpr/providers/', en: 'Find a provider', ar: 'ابحث عن مقدم رعاية', desc: { en: 'Explore public records with identity, membership and professional checks shown separately.', ar: 'استكشف السجلات العامة مع فصل الهوية والعضوية والفحوص المهنية.' } },
    { path: '/bpr/workspace/', en: 'Provider workspace', ar: 'مساحة الممارس', desc: { en: 'Explore a synthetic-data EMR demo and specialty tools. Availability is stated per feature.', ar: 'استكشف عرض سجل طبي ببيانات مصطنعة وأدوات التخصص، مع حالة كل ميزة.' } },
    { path: '/bpr/ai/', en: 'AI gateway & models', ar: 'بوابة الذكاء الاصطناعي والنماذج', desc: { en: 'Inspect the dated private model catalog and registry health checks. This public page never sends prompts.', ar: 'استعرض قائمة النماذج الخاصة المؤرخة وفحوص السجل. هذه الصفحة العامة لا ترسل أي مطالبات للنماذج.' } },
    { path: '/bpr/clinic/', en: 'Clinic reception', ar: 'استقبال العيادات', desc: { en: 'Try a reception workflow with synthetic requests, appointment steps and approved answers.', ar: 'جرّب سير الاستقبال بطلبات اصطناعية وخطوات المواعيد والإجابات المعتمدة.' } },
    { path: '/bpr/nphies/', en: 'NPHIES desk', ar: 'مكتب نفيس', desc: { en: 'Look up rejection codes and pre-check a synthetic message locally before integration.', ar: 'ابحث عن رموز الرفض وافحص رسالة اصطناعية محليًا قبل التكامل.' } },
    { path: '/bpr/developers/', en: 'FHIR & public API', ar: 'FHIR والواجهة العامة', desc: { en: 'Read the integration guide and inspect public FHIR resources and registry endpoints.', ar: 'اقرأ دليل التكامل واستكشف موارد FHIR العامة ونقاط اتصال السجل.' } },
    { path: '/bpr/research/', en: 'Research footprint', ar: 'البصمة البحثية', desc: { en: 'Trace works across ORCID, DOI records, Zenodo and Hugging Face with source provenance.', ar: 'تتبّع الأعمال عبر ORCID وسجلات DOI وZenodo وHugging Face مع مصادرها.' } },
    { path: '/bpr/ledger/', en: 'Transparency log', ar: 'السجل الشفاف', desc: { en: 'Replay the credential hash chain and check its signed head in your browser.', ar: 'أعد حساب سلسلة تجزئة الاعتمادات وتحقق من توقيع رأسها في متصفحك.' } },
    { path: '/bpr/status/', en: 'Operations status', ar: 'حالة التشغيل', desc: { en: 'See the registry’s actual monitoring results, including failures and snapshot timestamps.', ar: 'اطّلع على نتائج مراقبة السجل الفعلية، بما فيها الإخفاقات وأوقات اللقطات.' } },
    { path: '/bpr/record/', en: 'Inspect the founder’s record', ar: 'افحص سجل المؤسس', desc: { en: 'Founder’s BPR record with separated identity, signature, membership and professional checks.', ar: 'سجل BPR للمؤسس مع فصل الهوية والتوقيع والعضوية والفحوص المهنية.' } },
    { path: '/bos/', en: 'BOS — BrainSAIT & Doctor OS', ar: 'BOS — برينسايت وطبيب نظام', desc: { en: 'Deterministic calculators, PHI firewall, audit provenance and hash-chained records.', ar: 'حاسبات حتمية، حماية PHI، إثبات تدقيق وسجلات بسلسلة تجزئة.' } }
  ];

  var ar = document.documentElement.lang === 'ar';
  var label = function (r) { return ar ? r.ar : r.en; };
  var descOf = function (r) { return ar ? r.desc.ar : r.desc.en; };

  // ── ?gs=1 embed mode (Google Sites embed on nmbdsd.org) ───────────────────
  var params = new URLSearchParams(window.location.search);
  var isEmbed = params.get('gs') === '1';
  if (isEmbed) {
    document.documentElement.setAttribute('data-embed', 'gs');
    var keepEmbed = function (a) {
      var href = a.getAttribute('href') || '';
      if (href.charAt(0) !== '/' || href.indexOf('?') !== -1 || href.indexOf('#') !== -1) return;
      a.setAttribute('href', href + '?gs=1');
    };
    var embedChrome = function () {
      Array.prototype.forEach.call(document.querySelectorAll('header, footer, .bsnet, .skip-link'), function (el) {
        el.setAttribute('hidden', '');
      });
      Array.prototype.forEach.call(document.querySelectorAll('a[href^="/"]'), keepEmbed);
      var bar = document.createElement('div');
      bar.className = 'embed-bar';
      bar.innerHTML = '<span class="embed-tag">?gs=1 embed</span><span class="embed-host">' + (ar ? 'النموذج التضميني — nmbdsd.org' : 'embed mode — nmbdsd.org') + '</span>';
      document.body.insertBefore(bar, document.body.firstChild);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', embedChrome);
    else embedChrome();
  }

  // ── door detection (data-door-path preferred, else href match) ────────────
  var resolveDoor = function (a) {
    var dp = a.getAttribute('data-door-path');
    if (dp) return { el: a, path: dp };
    var href = a.getAttribute('href') || '';
    for (var i = 0; i < ROUTES.length; i++) {
      if (href === ROUTES[i].path || href === ROUTES[i].path + '?gs=1') {
        return { el: a, path: ROUTES[i].path };
      }
    }
    return null;
  };
  var doors = [];
  Array.prototype.forEach.call(document.querySelectorAll('a[href]'), function (a) {
    var d = resolveDoor(a);
    if (d) doors.push(d);
  });
  var seen = {};
  doors = doors.filter(function (d) {
    if (seen[d.path]) return false;
    seen[d.path] = true;
    return true;
  });

  // ── door-open wipe transition ─────────────────────────────────────────────
  var wipe = document.createElement('div');
  wipe.className = 'door-wipe';
  wipe.setAttribute('hidden', '');
  document.body.appendChild(wipe);
  var openDoor = function (href) {
    if (isEmbed) { window.location.href = href; return; }
    wipe.removeAttribute('hidden');
    requestAnimationFrame(function () { wipe.classList.add('active'); });
    setTimeout(function () { window.location.href = href; }, 320);
  };

  // ── keyboard: 1-9 jump to doors ───────────────────────────────────────────
  var isTyping = function (e) {
    var tag = (e.target && e.target.tagName) || '';
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable);
  };
  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (isTyping(e)) return;
    var n = parseInt(e.key, 10);
    if (n >= 1 && n <= doors.length) {
      e.preventDefault();
      openDoor(doors[n - 1].el.getAttribute('href'));
    }
  });

  // ── Ctrl+K quick-jump palette (glow command center) ───────────────────────
  var palette = null, paletteInput = null, paletteList = null, paletteItems = [], paletteActive = 0;
  function buildPalette() {
    palette = document.createElement('dialog');
    palette.className = 'palette-shell';
    palette.setAttribute('aria-label', ar ? 'انتقل إلى صفحة' : 'Jump to a page');
    palette.innerHTML =
      '<form method="dialog" class="palette-form">' +
      '<label class="palette-label" for="route-filter">' + (ar ? 'انتقل إلى' : 'Jump to') + '</label>' +
      '<input id="route-filter" type="search" autocomplete="off" spellcheck="false" placeholder="' + (ar ? 'ابحث في الصفحات…' : 'Filter pages…') + '">' +
      '<ul class="palette-list" id="route-list" role="listbox"></ul>' +
      '<p class="palette-hint"><kbd>↑</kbd><kbd>↓</kbd> ' + (ar ? 'تنقل' : 'move') +
      ' · <kbd>Enter</kbd> ' + (ar ? 'افتح' : 'open') + ' · <kbd>Esc</kbd> ' + (ar ? 'إغلاق' : 'close') + '</p>' +
      '</form>';
    document.body.appendChild(palette);
    paletteInput = palette.querySelector('#route-filter');
    paletteList = palette.querySelector('#route-list');
    paletteInput.addEventListener('input', renderPalette);
    paletteInput.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        paletteActive = (paletteActive + (e.key === 'ArrowDown' ? 1 : -1) + paletteItems.length) % paletteItems.length;
        renderPalette();
      }
    });
    palette.addEventListener('click', function (e) {
      if (e.target === palette) palette.close();
    });
    palette.addEventListener('cancel', function () { paletteActive = 0; });
  }
  function renderPalette() {
    var q = paletteInput.value.trim().toLowerCase();
    paletteItems = ROUTES.filter(function (r) {
      return !q || r.path.toLowerCase().indexOf(q) !== -1 || label(r).toLowerCase().indexOf(q) !== -1 || descOf(r).toLowerCase().indexOf(q) !== -1;
    });
    paletteActive = Math.min(paletteActive, Math.max(paletteItems.length - 1, 0));
    paletteList.innerHTML = paletteItems.map(function (r, i) {
      var active = i === paletteActive ? ' aria-selected="true"' : '';
      return '<li' + active + '><a href="' + (ar ? '/ar' : '') + r.path + (isEmbed ? '?gs=1' : '') + '" tabindex="-1"><span class="palette-name">' + label(r) + '</span><code>' + r.path + '</code><span class="palette-desc">' + descOf(r) + '</span></a></li>';
    }).join('') || '<li class="palette-empty">' + (ar ? 'لا توجد نتائج' : 'No matching page') + '</li>';
    var active = paletteList.children[paletteActive];
    if (active) active.scrollIntoView({ block: 'nearest' });
  }
  document.addEventListener('keydown', function (e) {
    var key = (e.key || '').toLowerCase();
    if (key !== 'k' || !(e.metaKey || e.ctrlKey)) return;
    if (isEmbed) return;
    // Ctrl+Shift+K opens the route palette; plain Ctrl+K stays with the landing tool-finder.
    if (!e.shiftKey && document.getElementById('tool-search')) return;
    e.preventDefault();
    if (!palette) buildPalette();
    if (palette.open) { palette.close(); return; }
    paletteActive = 0;
    paletteInput.value = '';
    renderPalette();
    palette.showModal();
    paletteInput.focus();
  });
  document.addEventListener('keydown', function (e) {
    if (palette && palette.open && e.key === 'Enter' && paletteItems.length) {
      e.preventDefault();
      var link = paletteList.querySelector('li[aria-selected="true"] a') || paletteList.querySelector('a');
      if (link) openDoor(link.getAttribute('href'));
    }
  });

  // ── reveal-on-scroll ──────────────────────────────────────────────────────
  var items = document.querySelectorAll('.reveal');
  if (!items.length) return;
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    Array.prototype.forEach.call(items, function (el) { el.classList.add('is-visible'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  Array.prototype.forEach.call(items, function (el) { io.observe(el); });
})();
