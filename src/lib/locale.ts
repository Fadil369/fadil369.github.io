export type Lang = 'ar' | 'en' | 'am';

// Language lives in the URL: /ar/... is Arabic, ?lang=am is Amharic, else English. Search engines
// get one stable URL per base language; the router runs with basename "/ar" so in-app links stay in Arabic.
export const AR_URL = typeof window !== 'undefined' && /^\/ar(\/|$)/.test(window.location.pathname);
export const BASENAME = AR_URL ? '/ar' : undefined;

export function detectInitialLang(): Lang {
  if (AR_URL) return 'ar';
  if (typeof window !== 'undefined') {
    const q = new URLSearchParams(window.location.search).get('lang');
    if (q === 'am') return 'am';
    if (q === 'en') return 'en';
    try {
      if (localStorage.getItem('bs-lang') === 'am') return 'am';
    } catch { /* ignore */ }
  }
  return 'en';
}

export function urlForLang(target: Lang, loc: Location = window.location): string {
  const basePath = loc.pathname.replace(/^\/ar(?=\/|$)/, '') || '/';
  const params = new URLSearchParams(loc.search);
  if (target === 'ar') {
    params.delete('lang');
    const q = params.toString();
    return `/ar${basePath === '/' ? '/' : basePath}` + (q ? '?' + q : '') + loc.hash;
  }
  if (target === 'am') {
    params.set('lang', 'am');
    return basePath + '?' + params.toString() + loc.hash;
  }
  params.delete('lang');
  const q = params.toString();
  return basePath + (q ? '?' + q : '') + loc.hash;
}

/** Path in the other language, keeping query and hash. */
export function counterpartUrl(loc: Location = window.location): string {
  return urlForLang(AR_URL ? 'en' : 'ar', loc);
}

/** Public URL of a route in the current language (route paths are written without /ar). */
export const localized = (path: string) => (AR_URL ? `/ar${path === '/' ? '/' : path}` : path);
