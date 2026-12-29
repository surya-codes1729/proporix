import { useApp } from '../context/AppContext';
import { TRACKS } from '../data/courses';
import { ACADEMY_OWNERS } from '../data/platformData';
import { LooperLogo } from './LooperLogo';

export function Footer() {
  const { navigate, t, setLoginRoleTab, user, isAdmin } = useApp();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#0B1528] text-slate-300">
      <div className="tri-accent-bar" aria-hidden="true" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <LooperLogo inverted />
            <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
              {t.footer.description}
            </p>
            <p className="text-xs font-semibold text-emerald-300">{t.brandTagline}</p>
          </div>

          {/* Learning Tracks */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">{t.footer.tracksHeading}</h3>
            <ul className="space-y-2.5 text-sm">
              {TRACKS.map((track) => (
                <li key={track}>
                  <button
                    type="button"
                    onClick={() => navigate('courses', { track })}
                    className="text-slate-400 hover:text-white transition-colors text-left cursor-pointer"
                  >
                    {track}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform Links */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">{t.footer.platformHeading}</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button type="button" onClick={() => navigate('courses', { track: 'All' })} className="text-slate-400 hover:text-white transition-colors cursor-pointer">
                  {t.nav.courses}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('hardware')} className="text-slate-400 hover:text-white transition-colors cursor-pointer">
                  {t.nav.hardware}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('compiler')} className="text-slate-400 hover:text-white transition-colors cursor-pointer">
                  {t.nav.compiler}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('ai-lab')} className="text-slate-400 hover:text-white transition-colors cursor-pointer">
                  {t.nav.aiLab}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('library')} className="text-slate-400 hover:text-white transition-colors cursor-pointer">
                  {t.nav.library}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('notices')} className="text-slate-400 hover:text-white transition-colors cursor-pointer">
                  {t.nav.noticeBoard}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('help-desk')} className="text-slate-400 hover:text-white transition-colors cursor-pointer">
                  {t.nav.helpDesk}
                </button>
              </li>
            </ul>
          </div>

          {/* Access & Legal */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">{t.footer.accessHeading}</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button type="button" onClick={() => navigate('dashboard')} className="text-slate-400 hover:text-white transition-colors cursor-pointer">
                  Certificates &amp; Workspace
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    if (user) {
                      navigate('dashboard');
                    } else {
                      setLoginRoleTab('student');
                      navigate('login');
                    }
                  }}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  Student Login
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    if (user && isAdmin) {
                      navigate('admin');
                    } else {
                      setLoginRoleTab('admin');
                      navigate('login');
                    }
                  }}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  Admin Login
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('privacy')} className="text-slate-400 hover:text-white transition-colors cursor-pointer">
                  {t.footer.privacy}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('terms')} className="text-slate-400 hover:text-white transition-colors cursor-pointer">
                  {t.footer.terms}
                </button>
              </li>
            </ul>

            <div className="mt-6 pt-5 border-t border-white/10">
              <p className="text-xs text-slate-400">
                YouTube · GitHub · LinkedIn — <span className="text-slate-500">{t.footer.comingSoon}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
            {ACADEMY_OWNERS.map((person, idx) => (
              <div key={person.email} className="text-slate-300">
                <span className={idx === 0 ? 'text-emerald-300 font-semibold' : 'text-red-300 font-semibold'}>
                  {person.role}:
                </span>{' '}
                <span className="font-semibold text-white">{person.name}</span>{' '}
                <span aria-hidden="true" className="text-slate-500">·</span>{' '}
                <a
                  href={`mailto:${person.email}`}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  {person.email}
                </a>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-400 shrink-0">English · বাংলা · हिन्दी</p>
        </div>

        <div className="mt-4 pt-4 border-t border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
          <p>© {year} PROPORIX Global Digital Skills &amp; Technology Academy. All rights reserved.</p>
          <p>Global Digital Learning Platform</p>
        </div>
      </div>
    </footer>
  );
}
