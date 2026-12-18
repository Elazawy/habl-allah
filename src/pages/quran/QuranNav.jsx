import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Menu, X, LogOut } from 'lucide-react';
import AccountLink from '../../components/AccountLink';
import DarkModeToggle from '../../components/DarkModeToggle';
import LanguageSwitcher from '../../components/LanguageSwitcher';
import logoGold from '../../assets/logo-gold.png';
import { useAuth } from '../../context/AuthContext';
import {
  DirectionalIcon,
  LocalizedLink,
  useLocalizedNavigate,
} from '../../i18n';

export default function QuranNav() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, isAdmin, signOut } = useAuth();
  const navigate = useLocalizedNavigate();
  const { t } = useTranslation('common');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSignOut = async () => {
    await signOut();
    navigate('/quran');
  };

  const isStudentLoggedIn = user && !isAdmin;
  const brandPath = isStudentLoggedIn ? '/quran/student/dashboard' : '/quran';

  const navLinks = isStudentLoggedIn
    ? [
        { label: t('nav.studentHome'), to: '/quran/student/dashboard' },
        { label: t('nav.lessons'), to: '/quran/student/lessons' },
        { label: t('nav.competitions'), to: '/quran/competitions' },
        { label: t('nav.courses'), to: '/quran/courses' },
      ]
    : [
        { label: t('nav.home'), to: '/quran' },
        { label: t('nav.chooseTeacher'), to: '/quran/teachers' },
        { label: t('nav.competitions'), to: '/quran/competitions' },
        { label: t('nav.courses'), to: '/quran/courses' },
      ];

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled ? 'shadow-md backdrop-blur-xl border-b' : 'bg-transparent'
      }`}
      style={{
        backgroundColor: scrolled ? 'var(--t-nav-scrolled)' : 'transparent',
        borderColor: 'var(--t-border)',
      }}
    >
      <div className="max-w-6xl mx-auto px-4 md:px-6 h-16 md:h-20 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2 md:gap-2.5">
          <LocalizedLink to={brandPath} className="shrink-0" onClick={() => setMenuOpen(false)}>
            <img src={logoGold} alt={t('brand.logoAlt')} className="w-9 h-9 md:w-10 md:h-10 object-contain" />
          </LocalizedLink>
          <AccountLink onClick={() => setMenuOpen(false)} />
        </div>

        {/* Desktop nav */}
        <nav className="hidden md:flex shrink-0 items-center gap-3 lg:gap-6">
          {navLinks.map((l) => (
            <LocalizedLink
              key={l.to}
              to={l.to}
              className="font-semibold text-sm transition-colors duration-200 pb-1 hover:opacity-100 opacity-60"
              style={{ color: 'var(--t-text)' }}
            >
              {l.label}
            </LocalizedLink>
          ))}
        </nav>

        {/* End actions: language switcher + dark mode toggle + auth status + mobile menu */}
        <div className="flex items-center gap-2 md:gap-3 shrink-0">
          <LanguageSwitcher onSelect={() => setMenuOpen(false)} />
          <DarkModeToggle />

          {user && (
            <button
              onClick={handleSignOut}
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-red-600 hover:bg-red-500/10 transition-colors cursor-pointer"
              title={t('nav.signOut')}
            >
              <DirectionalIcon icon={LogOut} className="w-3.5 h-3.5" />
              <span>{t('nav.logoutShort')}</span>
            </button>
          )}

          {/* Mobile menu toggle */}
          <button
            className="md:hidden p-2 rounded-xl transition-colors"
            style={{ color: 'var(--t-primary)' }}
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div
          className="md:hidden border-t px-5 py-4 flex flex-col gap-4 backdrop-blur-xl"
          style={{
            backgroundColor: 'var(--t-nav-mobile)',
            borderColor: 'var(--t-border)',
          }}
        >
          {navLinks.map((l) => (
            <LocalizedLink
              key={l.to}
              to={l.to}
              className="font-semibold text-base py-1"
              style={{ color: 'var(--t-primary)' }}
              onClick={() => setMenuOpen(false)}
            >
              {l.label}
            </LocalizedLink>
          ))}

          {user && (
            <div className="border-t pt-4 flex flex-col" style={{ borderColor: 'var(--t-border)' }}>
              <button
                onClick={() => {
                  setMenuOpen(false);
                  handleSignOut();
                }}
                className="flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold text-red-600 hover:bg-red-500/10 cursor-pointer"
              >
                <DirectionalIcon icon={LogOut} className="w-4 h-4" />
                <span>{t('nav.signOut')}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
