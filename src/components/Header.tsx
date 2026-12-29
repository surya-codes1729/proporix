import { useEffect, useState } from 'react';
import { Menu, X, LogOut, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Language, RoutePage } from '../types';
import { LooperLogo } from './LooperLogo';

const LANG_OPTIONS: { code: Language; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'bn', label: 'বাংলা' },
  { code: 'hi', label: 'हिन्दी' },
];

export function Header() {
  const {
    page,
    navigate,
    language,
    setLanguage,
    t,
    announcement,
    announcementDismissed,
    dismissAnnouncement,
    activeLearner,
    isAdmin,
    setLoginRoleTab,
    signOutUser,
  } = useApp();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      if (max <= 0) {
        setScrollPct(0);
        return;
      }
      setScrollPct(Math.min(100, Math.max(0, (window.scrollY / max) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [page]);

  const navItems: { id: RoutePage; label: string }[] = [
    { id: 'home', label: t.nav.home },
    { id: 'courses', label: t.nav.courses },
    { id: 'hardware', label: t.nav.hardware },
    { id: 'compiler', label: t.nav.compiler },
    { id: 'ai-lab', label: t.nav.aiLab },
    { id: 'library', label: t.nav.library },
    { id: 'dashboard', label: t.nav.dashboard },
    { id: 'help-desk', label: t.nav.helpDesk },
  ];

  const handleNav = (id: RoutePage) => {
    navigate(id);
    setMobileOpen(false);
  };

  return (
    <div className="sticky top-0 z-40">
      {/* Crisp Blue · Green · Red Brand Accent Bar */}
      <div className="tri-accent-bar" aria-hidden="true" />

      {/* Slim dark navy announcement bar */}
      {announcement.active && !announcementDismissed && (
        <div className="bg-[#0B1528] text-white border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-3 text-xs">
            <p className="truncate font-medium text-slate-100">{announcement.message}</p>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => handleNav('notices')}
                className="font-semibold text-emerald-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.nav.noticeBoard}
              </button>
              <button
                type="button"
                onClick={dismissAnnouncement}
                aria-label="Dismiss announcement"
                className="p-1 text-red-300 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Navigation Header */}
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          {/* Logo */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded-md cursor-pointer logo-hover-pop"
            aria-label="PROPORIX Home"
          >
            <LooperLogo />
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-4" aria-label="Main navigation">
            {navItems.map((item) => {
              const active =
                page === item.id || (item.id === 'courses' && page === 'course-detail');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`relative py-1 text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active ? 'text-[#1D4ED8]' : 'text-slate-600 hover:text-[#0B1528]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-[19px] h-[2px] bg-[#1D4ED8]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Language Switcher + Auth */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <div
              className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200"
              role="group"
              aria-label="Language selector"
            >
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLanguage(opt.code)}
                  className={`px-2 py-1 text-[11.5px] font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    language === opt.code
                      ? 'bg-white text-[#0B1528] shadow-xs'
                      : 'text-slate-600 hover:text-[#0B1528]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {activeLearner ? (
              <div className="flex items-center gap-2 shrink-0">
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => handleNav('admin')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 text-[#0B1528] hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#1D4ED8]" />
                    {t.nav.admin}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  title={`${activeLearner.name} (${activeLearner.email})`}
                >
                  <LogOut className="w-3.5 h-3.5" />
                  {t.nav.signOut}
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 shrink-0">
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => handleNav('admin')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 text-[#0B1528] hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#1D4ED8]" />
                    {t.nav.admin}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setLoginRoleTab('student');
                    handleNav('login');
                  }}
                  className="px-4 py-2 text-[13px] font-semibold text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.nav.signIn}
                </button>
              </div>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3 shadow-lg">
            <div className="flex flex-col space-y-1">
              {navItems.map((item) => {
                const active =
                  page === item.id || (item.id === 'courses' && page === 'course-detail');
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-blue-50 text-[#1D4ED8]'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => handleNav('admin')}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-[#0B1528] hover:bg-slate-50 cursor-pointer"
                >
                  {t.nav.admin}
                </button>
              )}
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
              <div className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200">
                {LANG_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setLanguage(opt.code)}
                    className={`px-2.5 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer ${
                      language === opt.code
                        ? 'bg-white text-[#0B1528] shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {activeLearner ? (
                <button
                  type="button"
                  onClick={() => {
                    void signOutUser();
                    setMobileOpen(false);
                  }}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 cursor-pointer"
                >
                  {t.nav.signOut}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setLoginRoleTab('student');
                    handleNav('login');
                  }}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#1D4ED8] text-white cursor-pointer"
                >
                  {t.nav.signIn}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Live Scroll Reading Progress Indicator */}
        <div className="h-[2.5px] w-full bg-slate-100 overflow-hidden" aria-hidden="true">
          <div
            className="h-full transition-[width] duration-150 ease-out"
            style={{
              width: `${scrollPct}%`,
              background: 'linear-gradient(90deg, #1d4ed8 0%, #059669 55%, #dc2626 100%)',
            }}
          />
        </div>
      </header>
    </div>
  );
}
