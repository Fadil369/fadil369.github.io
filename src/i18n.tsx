import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AR_URL, detectInitialLang, type Lang, urlForLang } from './lib/locale';

interface Ctx { lang: Lang; ar: boolean; am: boolean; toggle: () => void; setLang: (next: Lang) => void; t: (k: string) => string; }

const STRINGS: Record<Lang, Record<string, string>> = {
  en: {
    'nav.learn': 'Learn', 'nav.build': 'Build', 'nav.solutions': 'Solutions', 'nav.templates': 'Templates',
    'nav.all': 'All titles', 'brand': 'BrainSAIT Store',
    'cta.buy': 'Buy now', 'cta.details': 'Details', 'cta.demo': 'View demo', 'cta.getFree': 'Get free',
    'cta.apply': 'Apply now', 'cta.soon': 'Coming soon',
    'cta.login': 'Sign in for free access',
    'free.note': '🎓 Free for account holders — sign in to unlock',
    'free.holder': '🎓 You\'re signed in — this title is free for you',
    'checkout.note': 'Secure checkout completes on store.brainsait.de — payments, entitlement routing, and fulfillment all happen there',
    'filter.all': 'All', 'sub.healthcare': 'Healthcare', 'sub.business': 'Business',
    'sub.development': 'Development', 'sub.novel': 'Novels',
    'program.price': 'Program fee', 'program.tracks': 'Who is it for',
    'program.exceptions': 'Reduced fee', 'program.pick': 'Pick a solution to build',
    'free': 'Free', 'demo': 'Demo', 'from': 'from',
    'theme.dark': 'Switch to dark mode', 'theme.light': 'Switch to light mode',
  },
  ar: {
    'nav.learn': 'تعلّم', 'nav.build': 'ابنِ', 'nav.solutions': 'حلول', 'nav.templates': 'القوالب',
    'nav.all': 'كل العناوين', 'brand': 'متجر برينسايت',
    'cta.buy': 'اشترِ الآن', 'cta.details': 'التفاصيل', 'cta.demo': 'عرض تجريبي', 'cta.getFree': 'احصل مجاناً',
    'cta.apply': 'قدّم الآن', 'cta.soon': 'قريباً',
    'cta.login': 'سجّل دخولك للوصول المجاني',
    'free.note': '🎓 مجاني لأصحاب الحسابات — سجّل الدخول للتفعيل',
    'free.holder': '🎓 تم تسجيل دخولك — هذا العنوان مجاني لك',
    'checkout.note': 'يُستكمل الدفع بأمان على store.brainsait.de — هناك تتم المعاملة وربط الاستحقاق والتسليم',
    'filter.all': 'الكل', 'sub.healthcare': 'الرعاية الصحية', 'sub.business': 'الأعمال',
    'sub.development': 'التطوير', 'sub.novel': 'روايات',
    'program.price': 'رسوم البرنامج', 'program.tracks': 'لمن هذا البرنامج',
    'program.exceptions': 'رسوم مخفّضة', 'program.pick': 'اختر حلاً لتبنيه',
    'free': 'مجاني', 'demo': 'تجريبي', 'from': 'من',
    'theme.dark': 'الوضع الداكن', 'theme.light': 'الوضع الفاتح',
  },
  am: {
    'nav.learn': 'ይማሩ', 'nav.build': 'ይገንቡ', 'nav.solutions': 'መፍትሔዎች', 'nav.templates': 'ቅጾች',
    'nav.all': 'ሁሉም ርዕሶች', 'brand': 'BrainSAIT መደብር',
    'cta.buy': 'አሁን ይግዙ', 'cta.details': 'ዝርዝሮች', 'cta.demo': 'ማሳያ ይመልከቱ', 'cta.getFree': 'በነጻ ያግኙ',
    'cta.apply': 'አሁን ያመልክቱ', 'cta.soon': 'በቅርቡ',
    'cta.login': 'በነጻ ለመጠቀም ይግቡ',
    'free.note': '🎓 ለመለያ ባለቤቶች ነጻ — ለመክፈት ይግቡ',
    'free.holder': '🎓 ገብተዋል — ይህ ርዕስ ለእርስዎ ነጻ ነው',
    'checkout.note': 'ደህንነቱ የተጠበቀ ክፍያ በstore.brainsait.de ላይ ይጠናቀቃል',
    'filter.all': 'ሁሉም', 'sub.healthcare': 'የጤና እንክብካቤ', 'sub.business': 'ንግድ',
    'sub.development': 'ልማት', 'sub.novel': 'ልብ ወለድ',
    'program.price': 'የፕሮግራም ክፍያ', 'program.tracks': 'ለማን ነው',
    'program.exceptions': 'ቅናሽ ክፍያ', 'program.pick': 'የሚገነቡትን መፍትሔ ይምረጡ',
    'free': 'ነጻ', 'demo': 'ማሳያ', 'from': 'ከ',
    'theme.dark': 'ወደ ጨለማ ገጽታ ቀይር', 'theme.light': 'ወደ ብሩህ ገጽታ ቀይር',
  },
};

const C = createContext<Ctx>(null as unknown as Ctx);

type BsLangApi = { apply?: (lang: string, opts?: { persist?: boolean }) => void };

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => detectInitialLang());
  useEffect(() => {
    try { localStorage.setItem('bs-lang', lang); } catch { /* ignore */ }
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    const api = (window as unknown as { BrainSAITLang?: BsLangApi }).BrainSAITLang;
    api?.apply?.(lang, { persist: false });
  }, [lang]);
  const setLang = (next: Lang) => {
    try { localStorage.setItem('bs-lang', next); } catch { /* ignore */ }
    if (next === 'ar' && !AR_URL) {
      window.location.assign(urlForLang('ar'));
      return;
    }
    if (next !== 'ar' && AR_URL) {
      window.location.assign(urlForLang(next));
      return;
    }
    try {
      window.history.replaceState(window.history.state, '', urlForLang(next));
    } catch { /* ignore */ }
    setLangState(next);
    const api = (window as unknown as { BrainSAITLang?: BsLangApi }).BrainSAITLang;
    api?.apply?.(next, { persist: true });
  };
  const value = useMemo<Ctx>(() => ({
    lang, ar: lang === 'ar', am: lang === 'am',
    toggle: () => setLang(lang === 'ar' ? 'en' : 'ar'),
    setLang,
    t: (k) => STRINGS[lang][k] ?? k,
  }), [lang]);
  return <C.Provider value={value}>{children}</C.Provider>;
}

export const useI18n = () => useContext(C);

export function money(v: number | null | undefined, ar: boolean) {
  if (v == null) return ar ? 'عند الطلب' : 'On request';
  if (v === 0) return ar ? 'مجاني' : 'Free';
  const n = Number(v).toLocaleString('en-US', { maximumFractionDigits: v % 1 === 0 ? 0 : 2 });
  return ar ? `${n} ر.س` : `${n} SAR`;
}
