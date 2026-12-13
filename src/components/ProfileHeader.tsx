import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Command, Menu, Moon, Sun, X } from 'lucide-react';
import { useI18n } from '../i18n';
import { localized } from '../lib/locale';
import { openPalette, setTheme } from './CommandPalette';

// One header for every page. Items depend on where you are: on the profile, in-page sections;
// elsewhere, the other surfaces. Below 900px the nav collapses into a disclosure menu.
export function ProfileHeader() {
  const { lang, ar, am, setLang } = useI18n();
  const loc = useLocation();
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme !== 'light');
  const [open, setOpen] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const sync = () => setDark(document.documentElement.dataset.theme !== 'light');
    window.addEventListener('bs-theme', sync);
    return () => window.removeEventListener('bs-theme', sync);
  }, []);
  useEffect(() => setOpen(false), [loc.pathname, loc.hash]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); menuBtn.current?.focus(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const home = loc.pathname === '/' || loc.pathname === '/profile';
  const items = home
    ? [
        ['/profile#work', 'Work', 'الأعمال', 'ሥራዎች'],
        ['/profile#journey', 'Journey', 'المسار', 'ጉዞ'],
        ['/profile#research', 'Research', 'البحث', 'ምርምር'],
        ['/cv', 'CV', 'السيرة', 'ሲቪ'],
        ['/bpr', 'BPR', 'BPR', 'BPR'],
        ['/card', 'Card', 'البطاقة', 'ካርድ'],
      ]
    : [
        ['/profile', 'Profile', 'الملف', 'መገለጫ'],
        ['/cv', 'CV', 'السيرة', 'ሲቪ'],
        ['/card', 'Card', 'البطاقة', 'ካርድ'],
        ['/bpr', 'BPR', 'BPR', 'BPR'],
      ];

  return (
    <header className="profile-head">
      <Link className="profile-brand" to="/profile" aria-label="Dr. Mohamed El Fadil">
        <span>EF</span><strong>{ar ? 'د. محمد الفاضل' : am ? 'ዶ/ር ኤል-ፋዲል' : 'Dr. El Fadil'}</strong>
      </Link>
      <nav id="profile-nav" data-open={open} aria-label={ar ? 'التنقل الرئيسي' : am ? 'ዋና አሰሳ' : 'Main navigation'}>
        {items.map(([to, en, a, amLabel]) => to.includes('#')
          ? <Link key={to} to={to}>{ar ? a : am ? amLabel : en}</Link>
          : <NavLink key={to} to={to} end={to === '/'}>{ar ? a : am ? amLabel : en}</NavLink>)}
      </nav>
      <div className="profile-controls">
        <a href={localized('/')} aria-label={ar ? 'بوابة BrainSAIT' : am ? 'የBrainSAIT መድረክ' : 'BrainSAIT platform'} title={ar ? 'بوابة BrainSAIT' : am ? 'የBrainSAIT መድረክ' : 'BrainSAIT platform'}>↗</a>
        <button className="profile-cmdk" onClick={openPalette} aria-label={ar ? 'لوحة الأوامر (Ctrl+K)' : am ? 'የትእዛዝ ሰሌዳ (Ctrl+K)' : 'Command palette (Ctrl+K)'} aria-keyshortcuts="Control+K Meta+K">
          <Command size={15} /><span>K</span>
        </button>
        <button onClick={() => setTheme(dark ? 'light' : 'dark')} aria-label={dark ? (ar ? 'الوضع الفاتح' : am ? 'ብሩህ ሁነታ' : 'Light mode') : (ar ? 'الوضع الداكن' : am ? 'ጨለማ ሁነታ' : 'Dark mode')}>
          {dark ? <Sun size={17} /> : <Moon size={17} />}
        </button>
        <div className="profile-lang" role="group" aria-label={ar ? 'اللغة' : am ? 'ቋንቋ' : 'Language'}>
          <button type="button" data-bs-lang-btn="ar" lang="ar" aria-pressed={lang === 'ar'} aria-label="التبديل إلى العربية" onClick={() => setLang('ar')}>ع</button>
          <button type="button" data-bs-lang-btn="en" lang="en" aria-pressed={lang === 'en'} aria-label="Switch to English" onClick={() => setLang('en')}>EN</button>
          <button type="button" data-bs-lang-btn="am" lang="am" aria-pressed={lang === 'am'} aria-label="ወደ አማርኛ ቀይር" onClick={() => setLang('am')}>አማ</button>
        </div>
        <button ref={menuBtn} className="profile-menu" aria-expanded={open} aria-controls="profile-nav" aria-label={ar ? 'القائمة' : am ? 'ምናሌ' : 'Menu'} onClick={() => setOpen((o) => !o)}>
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
    </header>
  );
}
