// gateway.js — progressive enhancement for the six-doors landing pages.
// Everything here is optional: the pages are fully readable without JavaScript.
// Theme and mobile-menu stay owned by landing.js; this module adds the
// door table, ?gs=1 embed mode, door-open wipe, 1–9 door jump and Ctrl+K palette.
(function () {
  'use strict';

  // ── route table (door order) ──────────────────────────────────────────────
  // Keep in sync with the door list rendered by the page shell.
  var ROUTES = [
    { path: '/', en: 'The house', ar: 'البيت', door: 'home', desc: { en: 'BrainSAIT home — six doors, one verifiable house.', ar: 'الصفحة الرئيسية — ستة أبواب، بيت واحد.' } },
    { path: '/me/', en: 'The person', ar: 'الشخص', door: 'me', desc: { en: 'Profile, CV, card and the signed BPR record.', ar: 'الملف المهني، السيرة، البطاقة والسجل الموقّع.' } },
    { path: '/rnd/', en: 'Research & Development', ar: 'البحث والتطوير', door: 'rnd', desc: { en: 'DOI-registered works, open-source packages and FHIR labs.', ar: 'أعمال مسجّلة، حزم مفتوحة المصدر ومختبرات FHIR.' } },
    { path: '/inn/', en: 'Innovation', ar: 'الابتكار', door: 'inn', desc: { en: 'Healthcare innovation and identity technology.', ar: 'ابتكار الرعاية الصحية وتقنية الهوية.' } },
    { path: '/inn/hc/', en: 'Innovation · Healthcare', ar: 'الابتكار · الرعاية الصحية', door: 'inn', desc: { en: 'B.I.Lab healthcare challenges and the PNU proposal.', ar: 'تحديات B.I.Lab الصحية ومقترح PNU.' } },
    { path: '/inn/bpr/', en: 'Innovation · BPR', ar: 'الابتكار · BPR', door: 'inn', desc: { en: 'BPR identity technology inside the lab.', ar: 'تقنية هوية BPR داخل المختبر.' } },
    { path: '/inn/bilab/', en: 'Innovation · B.I.Lab', ar: 'الابتكار · مختبر B.I.Lab', door: 'inn', desc: { en: 'The B.I.Lab innovation lab.', ar: 'مختبر B.I.Lab للابتكار.' } },
    { path: '/inn/incubator/', en: 'Innovation · Incubator', ar: 'الابتكار · الحاضنة', door: 'inn', desc: { en: 'Joint incubator and training route.', ar: 'الحاضنة المشتركة والمسار التدريبي.' } },
    { path: '/gov/', en: 'Governance', ar: 'الحوكمة', door: 'gov', desc: { en: 'Governance policy briefs and civic oversight.', ar: 'موجزات الحوكمة والرقابة المدنية.' } },
    { path: '/gov/sudan/', en: 'Governance · Sudan', ar: 'الحوكمة · السودان', door: 'gov', desc: { en: 'Sudan sovereign reconstruction and Nile AI.', ar: 'الإعمار السيادي للسودان وذكاء النيل.' } },
    { path: '/gov/nmbd/', en: 'Governance · NMBD', ar: 'الحوكمة · NMBD', door: 'gov', desc: { en: 'NMBD civic modernization audit.', ar: 'التحديث الرقمي للحركة الوطنية.' } },
    { path: '/gov/projects/', en: 'Governance · Projects', ar: 'الحوكمة · المشاريع', door: 'gov', desc: { en: 'Portfolio of sovereign systems and ventures.', ar: 'محفظة الأنظمة السيادية والمشاريع.' } },
    { path: '/books/', en: 'Books', ar: 'الكتب', door: 'books', desc: { en: 'Bilingual library of original works.', ar: 'مكتبة ثنائية اللغة من المؤلفات الأصلية.' } },
    { path: '/projects/', en: 'Projects', ar: 'المشاريع', door: 'projects', desc: { en: 'Master portfolio index of flagship initiatives.', ar: 'فهرس المحفظة الرئيسية للمبادرات الرائدة.' } },
    { path: '/id/', en: 'Digital identity', ar: 'الهوية الرقمية', door: 'id', desc: { en: 'Sovereign identity, BPR verification and USSD.', ar: 'الهوية السيادية والتحقق عبر BPR ونظام USSD.' } },
    { path: '/sudan/', en: 'Sudan', ar: 'السودان', door: 'sudan', desc: { en: 'The Virtuous State and 500-Day Command Hub.', ar: 'الدولة الفاضلة ومركز قيادة الخمسمائة يوم.' } },
    { path: '/nmbd/', en: 'NMBD', ar: 'NMBD', door: 'nmbd', desc: { en: 'National Movement for Building & Development.', ar: 'الحركة الوطنية للبناء والتنمية.' } }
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
      return '<li' + active + '><a href="' + r.path + (isEmbed ? '?gs=1' : '') + '" tabindex="-1"><span class="palette-name">' + label(r) + '</span><code>' + r.path + '</code><span class="palette-desc">' + descOf(r) + '</span></a></li>';
    }).join('') || '<li class="palette-empty">' + (ar ? 'لا توجد نتائج' : 'No matching page') + '</li>';
    var active = paletteList.children[paletteActive];
    if (active) active.scrollIntoView({ block: 'nearest' });
  }
  document.addEventListener('keydown', function (e) {
    if (!((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) return;
    if (isEmbed) return;
    // The landing tool-finder (landing.js) owns Ctrl+K where present; never steal it.
    if (document.getElementById('tool-search')) return;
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
