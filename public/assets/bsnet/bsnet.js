/* BrainSAIT sites layer (shared across the home hub, the Innovation Lab and
   the Frontier Impact Incubator pages).
   1. Keeps every cross-site link in the visitor's language, including when a
      page switches language in place. Links opt in with data-bsnet="home|lab|incubator".
   2. Remembers an explicit language choice for all sites.
   3. Adds a "keep exploring" band before the page footer, marking where you are.
      A page that already shows the same destinations can opt out with
      data-journey="off" on its nav.bsnet.
   Without JavaScript the static hrefs in the markup still work. */
(function () {
  var H = document.documentElement;
  var TO = {
    home: { en: '/', ar: '/ar/', am: '/?lang=am' },
    lab: { en: '/bilab/?lang=en', ar: '/bilab/?lang=ar', am: '/bilab/?lang=am' },
    incubator: { en: '/incubator/?lang=en', ar: '/incubator/?lang=ar', am: '/incubator/?lang=am' },
    pnu: { en: '/incubator/?lang=en', ar: '/incubator/?lang=ar', am: '/incubator/?lang=am' }
  };
  var LABEL = { en: 'BrainSAIT sites', ar: 'مواقع برينسايت', am: 'የBrainSAIT ገጾች' };
  var SITES = [
    { k: 'home',
      kind: ['Platform', 'المنصة', 'መድረክ'],
      name: ['BrainSAIT', 'برينسايت', 'BrainSAIT'],
      desc: ['Provider identity, clinical tools and FHIR integration, built by a physician.',
             'هوية الممارسين والأدوات السريرية وتكامل <bdi dir="ltr">FHIR</bdi>، بناء طبيب.',
             'የጤና ባለሙያ ማንነት፣ ክሊኒካዊ መሣሪያዎችና የFHIR ትስስር በሐኪም የተገነባ።'],
      go: ['Open the platform', 'افتح المنصة', 'መድረኩን ይክፈቱ'] },
    { k: 'lab',
      kind: ['Lab', 'المختبر', 'ላብራቶሪ'],
      name: ['Innovation Lab', 'مختبر الابتكار', 'የፈጠራ ላብራቶሪ'],
      desc: ['Dated health-AI challenges on synthetic data, with open leaderboards.',
             'تحديات ذكاء اصطناعي صحي بمواعيد محددة وببيانات اصطناعية ولوحات صدارة مفتوحة.',
             'በሠው ሠራሽ መረጃ ላይ የተመሠረቱ የጤና-AI ፈተናዎች ከግልጽ ደረጃ ጋር።'],
      go: ['Open the Lab', 'افتح المختبر', 'ላብራቶሪውን ይክፈቱ'] },
    { k: 'incubator',
      kind: ['Proposal', 'المقترح', 'ንድፈ-ሐሳብ'],
      name: ['Frontier Impact Incubator', 'حاضنة الأثر', 'ፍሮንቲየር ኢምፓክት ማፍለቂያ'],
      desc: ['Proposed evidence-gated incubator for locally led health and aid organizations. Proposal only.',
             'حاضنة مقترحة بقيادة محلية لمنظمات الصحة والمساعدات. مقترح فقط.',
             'በአገር በቀል የጤናና እርዳታ ተቋማት ላይ ያተኮረ የቀረበ ማፍለቂያ መርሐ ግብር። ንድፈ-ሐሳብ ብቻ።'],
      go: ['Open the incubator', 'افتح المقترح', 'ማፍለቂያውን ይክፈቱ'] }
  ];

  var KEYS = ['bs-lang', 'bilab_lang'];
  function remember(l) { try { for (var i = 0; i < KEYS.length; i++) localStorage.setItem(KEYS[i], l); } catch (e) {} }
  var touched = false;
  ['click', 'keydown', 'touchstart'].forEach(function (ev) {
    addEventListener(ev, function () { touched = true; }, { capture: true, once: true, passive: true });
  });
  var asked = location.search.match(/[?&]lang=(ar|en|am)(?:&|$)/);
  if (asked) remember(asked[1]);

  function lang() {
    var l = (H.getAttribute('lang') || 'en').toLowerCase();
    if (l.indexOf('ar') === 0) return 'ar';
    if (l.indexOf('am') === 0) return 'am';
    return 'en';
  }
  function bi(p) {
    return '<span lang="en">' + p[0] + '</span><span lang="ar">' + p[1] + '</span><span lang="am">' + (p[2] || p[0]) + '</span>';
  }

  function journey() {
    var bar = document.querySelector('nav.bsnet');
    if (!bar || bar.getAttribute('data-journey') === 'off' || document.querySelector('.bsj')) return;
    var cur = bar.querySelector('a[aria-current="page"]');
    cur = cur ? cur.getAttribute('data-bsnet') : null;
    if (cur === 'pnu') cur = 'incubator';
    var items = SITES.map(function (s) {
      var here = s.k === cur;
      return '<li><a class="bsj-card" data-bsnet="' + s.k + '" href="' + TO[s.k].en + '"' + (here ? ' aria-current="page"' : '') + '>' +
        '<span class="bsj-row"><span class="bsj-kind">' + bi(s.kind) + '</span>' +
        (here ? '<span class="bsj-here">' + bi(['You are here', 'أنت هنا', 'እዚህ ነዎት']) + '</span>' : '') + '</span>' +
        '<b>' + bi(s.name) + '</b><span class="bsj-d">' + bi(s.desc) + '</span>' +
        '<span class="bsj-go">' + bi(here ? ['Back to top', 'العودة إلى الأعلى', 'ወደ ላይ ተመለስ'] : s.go) + ' <i aria-hidden="true">→</i></span></a></li>';
    }).join('');
    var sec = document.createElement('section');
    sec.className = 'bsj';
    sec.setAttribute('aria-labelledby', 'bsj-h');
    sec.innerHTML = '<div class="bsj-in"><p class="bsj-k">' + bi(['One BrainSAIT, three places', 'برينسايت: ثلاثة مواضع، رحلة واحدة', 'አንድ BrainSAIT፣ ሦስት መድረኮች']) + '</p>' +
      '<h2 id="bsj-h">' + bi(['Keep exploring BrainSAIT', 'تابع استكشاف برينسايت', 'BrainSAITን ማሰስ ይቀጥሉ']) + '</h2><ul class="bsj-grid">' + items + '</ul></div>';
    var f = document.querySelector('footer');
    if (f && f.parentNode) f.parentNode.insertBefore(sec, f); else document.body.appendChild(sec);
    var here = sec.querySelector('a[aria-current="page"]');
    if (here) here.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      var t = bar.querySelector('a[aria-current="page"]') || bar.querySelector('a');
      if (t) { try { t.focus({ preventScroll: true }); } catch (err) { t.focus(); } }
    });
  }

  function apply(user) {
    var l = lang(), i, a, t, n;
    if (user === true) remember(l);
    var links = document.querySelectorAll('[data-bsnet]');
    for (i = 0; i < links.length; i++) {
      a = links[i]; t = TO[a.getAttribute('data-bsnet')];
      if (t) a.setAttribute('href', t[l] || t.en);
    }
    n = document.querySelectorAll('nav.bsnet');
    for (i = 0; i < n.length; i++) n[i].setAttribute('aria-label', LABEL[l] || LABEL.en);
  }
  journey();
  apply();
  if (window.MutationObserver) new MutationObserver(function () { apply(touched); }).observe(H, { attributes: true, attributeFilter: ['lang'] });
})();
