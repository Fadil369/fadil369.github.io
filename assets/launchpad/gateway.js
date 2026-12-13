// gateway.js — progressive enhancement for the six-doors landing pages.
// Everything here is optional: the pages are fully readable without JavaScript.
// Theme and mobile-menu stay owned by landing.js; this module adds the
// door table, ?gs=1 embed mode, door-open wipe, 1–9 door jump and Ctrl+Shift+K palette.
(function () {
  'use strict';

  // ── route table (door order) ──────────────────────────────────────────────
  // Keep '/' first so verify:experience asserts prefix + '/' cleanly.
  var ROUTES = [
    { path: '/', en: 'BrainSAIT Constellation', ar: 'كوكبة برينسايت', am: 'የBrainSAIT ኮከበ-መረብ', desc: { en: 'Every BrainSAIT site in one interactive map.', ar: 'كل مواقع برينسايت في خريطة تفاعلية واحدة.', am: 'ሁሉም የBrainSAIT ድረ-ገጾች በአንድ ካርታ።' } },
    { path: '/home/', en: 'Toolkit hub', ar: 'مركز الأدوات', am: 'የመሣሪያዎች ማዕከል', desc: { en: 'Healthcare, connected by trust.', ar: 'رعاية صحية، تربطها الثقة.', am: 'በእምነት የተገናኘ የጤና እንክብካቤ።' } },
    { path: '/profile/', en: 'Profile', ar: 'الملف المهني', am: 'የሙያ መገለጫ', desc: { en: 'Physician profile, credentials and verifiable record.', ar: 'ملف الممارس الطبيب، المؤهلات والسجل القابل للتحقق.', am: 'የሐኪሙ መገለጫ፣ ማስረጃዎች እና ሊረጋገጥ የሚችል መዝገብ።' } },
    { path: '/cv/', en: 'CV', ar: 'السيرة الذاتية', am: 'ሲቪ (CV)', desc: { en: 'Curriculum vitae and professional history.', ar: 'السيرة الذاتية والمسار المهني.', am: 'የትምህርት እና የሙያ ታሪክ።' } },
    { path: '/card/', en: 'Contact card', ar: 'بطاقة التواصل', am: 'የመገኛ ካርድ', desc: { en: 'Digital contact card and printable two-sided card.', ar: 'بطاقة تواصل رقمية قابلة للطباعة.', am: 'ዲጂታል እና ለህትመት ዝግጁ የመገኛ ካርድ።' } },
    { path: '/bpr/', en: 'BPR Registry', ar: 'سجل BPR', am: 'የBPR መዝገብ', desc: { en: 'Provider identity, verification, transparency and FHIR infrastructure.', ar: 'هوية الممارسين، التحقق، الشفافية وبنية FHIR.', am: 'የባለሙያ ማንነት፣ ማረጋገጫ፣ ግልጽነት እና የFHIR መሠረተ ልማት።' } },
    { path: '/bpr/verify/', en: 'Verify a credential', ar: 'تحقق من اعتماد', am: 'ማረጋገጫ ይፈትሹ', desc: { en: 'Check the signature, validity window and registry status on your device.', ar: 'افحص التوقيع ومدة الصلاحية وحالة السجل على جهازك.', am: 'ፊርማውን፣ የጊዜ ገደቡን እና የመዝገብ ሁኔታውን በመሣሪያዎ ላይ ያረጋግጡ።' } },
    { path: '/bpr/providers/', en: 'Find a provider', ar: 'ابحث عن مقدم رعاية', am: 'ባለሙያ ይፈልጉ', desc: { en: 'Explore public records with identity, membership and professional checks shown separately.', ar: 'استكشف السجلات العامة مع فصل الهوية والعضوية والفحوص المهنية.', am: 'ማንነት፣ አባልነት እና ሙያዊ ፍተሻዎች ተለይተው የሚታዩ የሕዝብ መዝገቦችን ያስሱ።' } },
    { path: '/bpr/workspace/', en: 'Provider workspace', ar: 'مساحة الممارس', am: 'የባለሙያ የሥራ ቦታ', desc: { en: 'Explore a synthetic-data EMR demo and specialty tools. Availability is stated per feature.', ar: 'استكشف عرض سجل طبي ببيانات مصطنعة وأدوات التخصص، مع حالة كل ميزة.', am: 'የሰው ሠራሽ መረጃ EMR ማሳያ እና ልዩ መሣሪያዎችን ያስሱ።' } },
    { path: '/bpr/ai/', en: 'AI gateway & models', ar: 'بوابة الذكاء الاصطناعي والنماذج', am: 'የAI መግቢያ እና ሞዴሎች', desc: { en: 'Inspect the dated private model catalog and registry health checks. This public page never sends prompts.', ar: 'استعرض قائمة النماذج الخاصة المؤرخة وفحوص السجل. هذه الصفحة العامة لا ترسل أي مطالبات للنماذج.', am: 'የግል ሞዴል ካታሎግ እና የመዝገብ ጤና ፍተሻዎችን ይመልከቱ።' } },
    { path: '/bpr/clinic/', en: 'Clinic reception', ar: 'استقبال العيادات', am: 'የክሊኒክ መቀበያ', desc: { en: 'Try a reception workflow with synthetic requests, appointment steps and approved answers.', ar: 'جرّب سير الاستقبال بطلبات اصطناعية وخطوات المواعيد والإجابات المعتمدة.', am: 'በሰው ሠራሽ ጥያቄዎች እና የቀጠሮ ደረጃዎች የመቀበያ ሂደቱን ይሞክሩ።' } },
    { path: '/bpr/nphies/', en: 'NPHIES desk', ar: 'مكتب نفيس', am: 'የNPHIES ዴስክ', desc: { en: 'Look up rejection codes and pre-check a synthetic message locally before integration.', ar: 'ابحث عن رموز الرفض وافحص رسالة اصطناعية محليًا قبل التكامل.', am: 'የውድቅ ኮዶችን ይፈልጉ እና መልእክትን በመሣሪያዎ ላይ ያረጋግጡ።' } },
    { path: '/bpr/developers/', en: 'FHIR & public API', ar: 'FHIR والواجهة العامة', am: 'FHIR እና የሕዝብ API', desc: { en: 'Read the integration guide and inspect public FHIR resources and registry endpoints.', ar: 'اقرأ دليل التكامل واستكشف موارد FHIR العامة ونقاط اتصال السجل.', am: 'የውህደት መመሪያውን ያንብቡ እና የFHIR ግብዓቶችን ይመልከቱ።' } },
    { path: '/bpr/research/', en: 'Research footprint', ar: 'البصمة البحثية', am: 'የምርምር አሻራ', desc: { en: 'Trace works across ORCID, DOI records, Zenodo and Hugging Face with source provenance.', ar: 'تتبّع الأعمال عبر ORCID وسجلات DOI وZenodo وHugging Face مع مصادرها.', am: 'ሥራዎችን በORCID፣ DOI፣ Zenodo እና Hugging Face ይከታተሉ።' } },
    { path: '/bpr/ledger/', en: 'Transparency log', ar: 'السجل الشفاف', am: 'የግልጽነት መዝገብ', desc: { en: 'Replay the credential hash chain and check its signed head in your browser.', ar: 'أعد حساب سلسلة تجزئة الاعتمادات وتحقق من توقيع رأسها في متصفحك.', am: 'የማረጋገጫ ሃሽ ሰንሰለቱን እና ፊርማውን በአሳሽዎ ያረጋግጡ።' } },
    { path: '/bpr/status/', en: 'Operations status', ar: 'حالة التشغيل', am: 'የክንውን ሁኔታ', desc: { en: 'See the registry’s actual monitoring results, including failures and snapshot timestamps.', ar: 'اطّلع على نتائج مراقبة السجل الفعلية، بما فيها الإخفاقات وأوقات اللقطات.', am: 'የመዝገቡን ትክክለኛ የክትትል ውጤቶች ይመልከቱ።' } },
    { path: '/bpr/record/', en: 'Inspect the founder’s record', ar: 'افحص سجل المؤسس', am: 'የመሥራቹን መዝገብ ይመልከቱ', desc: { en: 'Founder’s BPR record with separated identity, signature, membership and professional checks.', ar: 'سجل BPR للمؤسس مع فصل الهوية والتوقيع والعضوية والفحوص المهنية.', am: 'የመሥራቹ የBPR መዝገብ ከተለዩ ማንነት እና ሙያዊ ፍተሻዎች ጋር።' } },
    { path: '/id/', fixed: true, en: 'ID.SD', ar: 'ID.SD — الهوية الرقمية للسودان', am: 'ID.SD — የሱዳን ዲጂታል ማንነት', desc: { en: 'Proposed digital identity & trust initiative for Sudan.', ar: 'مبادرة مقترحة للهوية الرقمية والثقة في السودان.', am: 'ለሱዳን የቀረበ የዲጂታል ማንነት እና እምነት ተነሳሽነት።' } },
    { path: '/incubator/', fixed: true, en: 'Frontier Impact Incubator', ar: 'حاضنة الأثر', am: 'ፍሮንቲየር የኢምፓክት ማፍለቂያ', desc: { en: 'Evidence-gated incubator for locally led organisations.', ar: 'حاضنة مقترحة بقيادة محلية لمنظمات الصحة والأثر.', am: 'በማስረጃ ላይ የተመሠረተ የአገር በቀል ተቋማት ማፍለቂያ።' } },
    { path: 'https://fadil369.github.io/NMBD/', external: true, en: 'NMBD', ar: 'الحركة الوطنية للبناء والتنمية', am: 'NMBD — ብሔራዊ ንቅናቄ', desc: { en: 'National Movement for Building & Development portal.', ar: 'بوابة الحركة الوطنية للبناء والتنمية.', am: 'የብሔራዊ ግንባታ እና ልማት ንቅናቄ ፖርታል።' } },
    { path: '/bos/', en: 'BOS — BrainSAIT & Doctor OS', ar: 'BOS — برينسايت وطبيب نظام', am: 'BOS — BrainSAIT እና Doctor OS', desc: { en: 'Deterministic calculators, PHI firewall, audit provenance and hash-chained records.', ar: 'حاسبات حتمية، حماية PHI، إثبات تدقيق وسجلات بسلسلة تجزئة.', am: 'ትክክለኛ የሕክምና ማስያዎች፣ የPHI ጥበቃ እና ኦዲት መዝገቦች።' } }
  ];

  var getLang = function () {
    var l = (document.documentElement.lang || 'en').toLowerCase();
    return l === 'ar' ? 'ar' : l === 'am' ? 'am' : 'en';
  };
  var label = function (r) { var l = getLang(); return r[l] || r.en; };
  var descOf = function (r) { var l = getLang(); return r.desc[l] || r.desc.en; };
  var hrefOf = function (r) {
    var l = getLang();
    if (r.external) return r.path + (l === 'am' ? '?lang=am' : l === 'ar' ? '?lang=ar' : '');
    if (r.fixed) return r.path + (l === 'am' ? '?lang=am' : l === 'ar' ? '?lang=ar' : '');
    if (l === 'ar') return '/ar' + r.path + (isEmbed ? '?gs=1' : '');
    if (l === 'am') return r.path + (r.path === '/' ? '?lang=am' : (isEmbed ? '?gs=1&lang=am' : '?lang=am'));
    return r.path + (isEmbed ? '?gs=1' : '');
  };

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
      var ar = getLang() === 'ar';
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

  // ── Ctrl+Shift+K quick-jump palette ───────────────────────────────────────
  var palette = null, paletteInput = null, paletteList = null, paletteItems = [], paletteActive = 0;
  function uiStrings() {
    var l = getLang();
    if (l === 'ar') return { aria: 'انتقل إلى صفحة', label: 'انتقل إلى', ph: 'ابحث في الصفحات…', move: 'تنقل', open: 'افتح', close: 'إغلاق', empty: 'لا توجد نتائج' };
    if (l === 'am') return { aria: 'ወደ ገጽ ዝለል', label: 'ወደ ሂድ', ph: 'ገጾችን አጣራ…', move: 'አንቀሳቅስ', open: 'ክፈት', close: 'ዝጋ', empty: 'ተዛማጅ ገጽ የለም' };
    return { aria: 'Jump to a page', label: 'Jump to', ph: 'Filter pages…', move: 'move', open: 'open', close: 'close', empty: 'No matching page' };
  }
  function buildPalette() {
    var u = uiStrings();
    palette = document.createElement('dialog');
    palette.className = 'palette-shell';
    palette.setAttribute('aria-label', u.aria);
    palette.innerHTML =
      '<form method="dialog" class="palette-form">' +
      '<label class="palette-label" for="route-filter">' + u.label + '</label>' +
      '<input id="route-filter" type="search" autocomplete="off" spellcheck="false" placeholder="' + u.ph + '">' +
      '<ul class="palette-list" id="route-list" role="listbox"></ul>' +
      '<p class="palette-hint"><kbd>↑</kbd><kbd>↓</kbd> ' + u.move +
      ' · <kbd>Enter</kbd> ' + u.open + ' · <kbd>Esc</kbd> ' + u.close + '</p>' +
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
    var u = uiStrings();
    var q = paletteInput.value.trim().toLowerCase();
    paletteItems = ROUTES.filter(function (r) {
      return !q || r.path.toLowerCase().indexOf(q) !== -1 || label(r).toLowerCase().indexOf(q) !== -1 || descOf(r).toLowerCase().indexOf(q) !== -1;
    });
    paletteActive = Math.min(paletteActive, Math.max(paletteItems.length - 1, 0));
    paletteList.innerHTML = paletteItems.map(function (r, i) {
      var active = i === paletteActive ? ' aria-selected="true"' : '';
      return '<li' + active + '><a href="' + hrefOf(r) + '" tabindex="-1"><span class="palette-name">' + label(r) + '</span><code>' + r.path + '</code><span class="palette-desc">' + descOf(r) + '</span></a></li>';
    }).join('') || '<li class="palette-empty">' + u.empty + '</li>';
    var active = paletteList.children[paletteActive];
    if (active) active.scrollIntoView({ block: 'nearest' });
  }
  document.addEventListener('keydown', function (e) {
    var key = (e.key || '').toLowerCase();
    if (key !== 'k' || !(e.metaKey || e.ctrlKey)) return;
    if (isEmbed) return;
    if (!e.shiftKey && document.getElementById('tool-search')) return;
    e.preventDefault();
    if (!palette) buildPalette();
    if (palette.open) { palette.close(); return; }
    var u = uiStrings();
    palette.setAttribute('aria-label', u.aria);
    palette.querySelector('.palette-label').textContent = u.label;
    paletteInput.placeholder = u.ph;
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
