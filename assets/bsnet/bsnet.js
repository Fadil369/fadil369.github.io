/* BrainSAIT sites bar: keeps every cross-site link in the visitor's current
   language, and re-points them when a page switches language in place.
   Links opt in with data-bsnet="home|lab|pnu". Without JavaScript the static
   hrefs in the markup still work. */
(function () {
  var H = document.documentElement;
  var TO = {
    home: { en: '/', ar: '/ar/' },
    lab: { en: '/bilab/?lang=en', ar: '/bilab/?lang=ar' },
    pnu: { en: '/pnu/v2/?lang=en', ar: '/pnu/v2/?lang=ar' }
  };
  var LABEL = { en: 'BrainSAIT sites', ar: 'مواقع برينسايت' };
  function lang() { return (H.getAttribute('lang') || 'en').toLowerCase().indexOf('ar') === 0 ? 'ar' : 'en'; }
  function apply() {
    var l = lang(), i, a, t, n;
    var links = document.querySelectorAll('[data-bsnet]');
    for (i = 0; i < links.length; i++) {
      a = links[i]; t = TO[a.getAttribute('data-bsnet')];
      if (t) a.setAttribute('href', t[l]);
    }
    n = document.querySelectorAll('nav.bsnet');
    for (i = 0; i < n.length; i++) n[i].setAttribute('aria-label', LABEL[l]);
  }
  apply();
  if (window.MutationObserver) new MutationObserver(apply).observe(H, { attributes: true, attributeFilter: ['lang'] });
})();
