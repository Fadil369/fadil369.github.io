/* BrainSAIT sites layer (shared by the home page, the Innovation Lab and the
   PNU proposal pages).
   1. Keeps every cross-site link in the visitor's language, including when a
      page switches language in place. Links opt in with data-bsnet="home|lab|pnu".
   2. Remembers an explicit language choice for all three sites.
   3. Adds a "keep exploring" band before the page footer, marking where you are.
      A page that already shows the same destinations can opt out with
      data-journey="off" on its nav.bsnet.
   Without JavaScript the static hrefs in the markup still work. */
(function () {
  var H = document.documentElement;
  var TO = {
    home: { en: '/', ar: '/ar/' },
    lab: { en: '/bilab/?lang=en', ar: '/bilab/?lang=ar' },
    pnu: { en: '/pnu/v2/?lang=en', ar: '/pnu/v2/?lang=ar' }
  };
  var LABEL = { en: 'BrainSAIT sites', ar: 'مواقع برينسايت' };
  var SITES = [
    { k: 'home',
      kind: ['Platform', 'المنصة'], name: ['BrainSAIT', 'برينسايت'],
      desc: ['Provider identity, clinical tools and FHIR integration, built by a physician.',
             'هوية الممارسين والأدوات السريرية وتكامل <bdi dir="ltr">FHIR</bdi>، بناء طبيب.'],
      go: ['Open the platform', 'افتح المنصة'] },
    { k: 'lab',
      kind: ['Lab', 'المختبر'], name: ['Innovation Lab', 'مختبر الابتكار'],
      desc: ['Dated health-AI challenges on synthetic data, with open leaderboards.',
             'تحديات ذكاء اصطناعي صحي بمواعيد محددة وببيانات اصطناعية ولوحات صدارة مفتوحة.'],
      go: ['Open the Lab', 'افتح المختبر'] },
    { k: 'pnu',
      kind: ['Proposal', 'المقترح'], name: ['PNU proposal', 'مقترح <bdi dir="ltr">PNU</bdi>'],
      desc: ['A joint incubator and training route proposed to a university centre. No agreement has been signed.',
             'حاضنة مشتركة ومسار تدريبي مقترحان على مركز جامعي. لم يُبرم أي اتفاق.'],
      go: ['Read the proposal', 'اقرأ المقترح'] }
  ];

  // One language preference for the three sites (the Lab and the proposal keep their own keys).
  var KEYS = ['bs-lang', 'bilab_lang'];
  function remember(l) { try { for (var i = 0; i < KEYS.length; i++) localStorage.setItem(KEYS[i], l); } catch (e) {} }
  // A switch only counts as the visitor's choice once they have interacted; a page's
  // own default language at load must not be saved as if they had picked it.
  var touched = false;
  ['click', 'keydown', 'touchstart'].forEach(function (ev) {
    addEventListener(ev, function () { touched = true; }, { capture: true, once: true, passive: true });
  });
  var asked = location.search.match(/[?&]lang=(ar|en)(?:&|$)/);
  if (asked) remember(asked[1]);

  function lang() { return (H.getAttribute('lang') || 'en').toLowerCase().indexOf('ar') === 0 ? 'ar' : 'en'; }
  function bi(p) { return '<span lang="en">' + p[0] + '</span><span lang="ar">' + p[1] + '</span>'; }

  function journey() {
    var bar = document.querySelector('nav.bsnet');
    if (!bar || bar.getAttribute('data-journey') === 'off' || document.querySelector('.bsj')) return;
    var cur = bar.querySelector('a[aria-current="page"]');
    cur = cur ? cur.getAttribute('data-bsnet') : null;
    var items = SITES.map(function (s) {
      var here = s.k === cur;
      return '<li><a class="bsj-card" data-bsnet="' + s.k + '" href="' + TO[s.k].en + '"' + (here ? ' aria-current="page"' : '') + '>' +
        '<span class="bsj-row"><span class="bsj-kind">' + bi(s.kind) + '</span>' +
        (here ? '<span class="bsj-here">' + bi(['You are here', 'أنت هنا']) + '</span>' : '') + '</span>' +
        '<b>' + bi(s.name) + '</b><span class="bsj-d">' + bi(s.desc) + '</span>' +
        '<span class="bsj-go">' + bi(here ? ['Back to top', 'العودة إلى الأعلى'] : s.go) + ' <i aria-hidden="true">→</i></span></a></li>';
    }).join('');
    var sec = document.createElement('section');
    sec.className = 'bsj';
    sec.setAttribute('aria-labelledby', 'bsj-h');
    sec.innerHTML = '<div class="bsj-in"><p class="bsj-k">' + bi(['One BrainSAIT, three places', 'برينسايت: ثلاثة مواضع، رحلة واحدة']) + '</p>' +
      '<h2 id="bsj-h">' + bi(['Keep exploring BrainSAIT', 'تابع استكشاف برينسايت']) + '</h2><ul class="bsj-grid">' + items + '</ul></div>';
    var f = document.querySelector('footer');
    if (f && f.parentNode) f.parentNode.insertBefore(sec, f); else document.body.appendChild(sec);
    // the "you are here" card scrolls to the top instead of reloading the page
    var here = sec.querySelector('a[aria-current="page"]');
    if (here) here.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      // keep keyboard focus with the visitor: move it to the top of the page, not off-screen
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
      if (t) a.setAttribute('href', t[l]);
    }
    n = document.querySelectorAll('nav.bsnet');
    for (i = 0; i < n.length; i++) n[i].setAttribute('aria-label', LABEL[l]);
  }
  journey();
  apply();
  if (window.MutationObserver) new MutationObserver(function () { apply(touched); }).observe(H, { attributes: true, attributeFilter: ['lang'] });
})();
