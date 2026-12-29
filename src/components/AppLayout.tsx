import { useMemo, useState, type ReactNode } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  Home,
  Users,
  Stethoscope,
  FolderHeart,
  Activity,
  Video,
  Pill,
  FlaskConical,
  ScanEye,
  Bell,
  ReceiptText,
  LifeBuoy,
  ShieldCheck,
  Languages,
  Search,
  Mic,
  ChevronDown,
  Menu,
  X,
  WifiLow,
  HelpCircle,
} from 'lucide-react';
import { useVivora } from '../context/VivoraContext';
import { LANGUAGE_META } from '../i18n';
import type { Language } from '../types';
import { VivoraLogo } from './VivoraLogo';
import { ToastStack } from './ui';

export function AppLayout({ children }: { children: ReactNode }) {
  const {
    state,
    t,
    activeMember,
    unreadCount,
    setActiveMember,
    setLanguage,
    toasts,
    dismissToast,
    showToast,
  } = useVivora();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [familyMenuOpen, setFamilyMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [listening, setListening] = useState(false);

  const primaryNav = [
    { to: '/app/home', label: t.nav.home, icon: Home },
    { to: '/app/family', label: t.nav.family, icon: Users },
    { to: '/app/doctors', label: t.nav.doctors, icon: Stethoscope },
    { to: '/app/records', label: t.nav.records, icon: FolderHeart },
    { to: '/app/wellness', label: t.nav.wellness, icon: Activity },
  ];

  const servicesNav = [
    { to: '/app/consultations', label: t.nav.consultations, icon: Video },
    { to: '/app/medicines', label: t.nav.medicines, icon: Pill },
    { to: '/app/labs', label: t.nav.labs, icon: FlaskConical },
    { to: '/app/skin-check', label: t.nav.skinCheck, icon: ScanEye },
    { to: '/app/notifications', label: t.nav.notifications, icon: Bell, badge: unreadCount },
    { to: '/app/billing', label: t.nav.billing, icon: ReceiptText },
    { to: '/app/support', label: t.nav.support, icon: LifeBuoy },
    { to: '/app/privacy', label: t.nav.privacy, icon: ShieldCheck },
    { to: '/app/settings', label: t.nav.settings, icon: Languages },
  ];

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;
    const doctors = state.doctors
      .filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.specialty.toLowerCase().includes(q) ||
          d.simpleSpecialty.toLowerCase().includes(q)
      )
      .slice(0, 3);
    const medicines = state.medicines
      .filter(
        (m) =>
          m.name.toLowerCase().includes(q) || m.genericName.toLowerCase().includes(q)
      )
      .slice(0, 3);
    const tests = state.labTests
      .filter(
        (l) =>
          l.name.toLowerCase().includes(q) || l.category.toLowerCase().includes(q)
      )
      .slice(0, 3);
    const records = state.records
      .filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          r.tags.some((tag) => tag.toLowerCase().includes(q))
      )
      .slice(0, 3);
    const total = doctors.length + medicines.length + tests.length + records.length;
    return { doctors, medicines, tests, records, total };
  }, [searchQuery, state.doctors, state.medicines, state.labTests, state.records]);

  const handleVoiceSearch = () => {
    const w = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        start: () => void;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        start: () => void;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
      };
    };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      showToast({
        type: 'info',
        title: 'Voice input unavailable in this browser',
        message: 'Simulated example query inserted: "Cardiologist".',
      });
      setSearchQuery('Cardiologist');
      setSearchOpen(true);
      return;
    }
    try {
      const recog = new SR();
      recog.lang = state.language === 'te' ? 'te-IN' : state.language === 'hi' ? 'hi-IN' : 'en-IN';
      setListening(true);
      recog.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript ?? '';
        setSearchQuery(transcript);
        setSearchOpen(true);
      };
      recog.onerror = () => {
        setListening(false);
        showToast({ type: 'warning', title: 'Could not capture voice', message: 'Please type your search instead.' });
      };
      recog.onend = () => setListening(false);
      recog.start();
    } catch {
      setListening(false);
    }
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-teal-50 text-teal-800 font-semibold border border-teal-100'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent'
    }`;

  return (
    <div className="min-h-screen bg-[#f5f7f6] text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200/90 bg-white lg:flex">
        <div className="flex h-18 items-center border-b border-slate-100 px-5">
          <Link to="/app/home">
            <VivoraLogo tagline={t.brandTagline} />
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Primary navigation">
          <div className="space-y-1">
            {primaryNav.map((item) => (
              <NavLink key={item.to} to={item.to} className={navLinkClass}>
                <item.icon className="h-4.5 w-4.5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            ))}
          </div>

          <div className="mt-6">
            <p className="mb-2 px-3 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              {t.servicesHeading}
            </p>
            <div className="space-y-1">
              {servicesNav.map((item) => (
                <NavLink key={item.to} to={item.to} className={navLinkClass}>
                  <item.icon className="h-4.5 w-4.5 shrink-0" />
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[11px] font-bold text-white">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        </nav>

        <div className="border-t border-slate-100 p-3.5">
          <div className="rounded-xl bg-teal-50/70 px-3 py-2.5 text-[11px] leading-relaxed text-teal-900">
            <span className="font-semibold">Demo Mode:</span> {t.demoBadge}
          </div>
        </div>
      </aside>

      {/* Main wrapper */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-sm sm:h-18 sm:px-6">
          <div className="flex items-center gap-2 lg:hidden">
            <Link to="/app/home" aria-label="VIVORA Home">
              <VivoraLogo compact />
            </Link>
          </div>

          {/* Search Bar */}
          <div className="relative max-w-xl flex-1">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 focus-within:border-teal-600 focus-within:bg-white focus-within:ring-2 focus-within:ring-teal-100">
              <Search className="h-4 w-4 shrink-0 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onBlur={() => window.setTimeout(() => setSearchOpen(false), 180)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder={t.header.searchPlaceholder}
                className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                aria-label="Global search"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-slate-400 hover:text-slate-700"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={handleVoiceSearch}
                className={`rounded-lg p-1.5 transition-colors ${
                  listening
                    ? 'bg-rose-100 text-rose-700'
                    : 'text-slate-500 hover:bg-slate-200 hover:text-teal-700'
                }`}
                title={t.header.voiceSearch}
                aria-label={t.header.voiceSearch}
              >
                <Mic className="h-4 w-4" />
              </button>
            </div>

            {searchOpen && searchResults && (
              <div className="vivora-card absolute top-full right-0 left-0 z-40 mt-2 max-h-[70vh] overflow-y-auto p-3 shadow-xl">
                {searchResults.total === 0 ? (
                  <p className="py-4 text-center text-sm text-slate-500">{t.header.noSearchResults}</p>
                ) : (
                  <div className="space-y-3 text-sm">
                    {searchResults.doctors.length > 0 && (
                      <div>
                        <p className="mb-1 px-2 text-[11px] font-bold tracking-wider text-slate-400 uppercase">Doctors</p>
                        {searchResults.doctors.map((d) => (
                          <button
                            key={d.id}
                            type="button"
                            onMouseDown={() => navigate(`/app/doctors?doctor=${d.id}`)}
                            className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-left hover:bg-teal-50"
                          >
                            <span>
                              <span className="font-semibold text-slate-900">{d.name}</span>{' '}
                              <span className="text-slate-500">· {d.specialty}</span>
                            </span>
                            <span className="text-xs font-semibold text-teal-700">₹{d.fee}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {searchResults.medicines.length > 0 && (
                      <div>
                        <p className="mb-1 px-2 text-[11px] font-bold tracking-wider text-slate-400 uppercase">Medicines</p>
                        {searchResults.medicines.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onMouseDown={() => navigate('/app/medicines')}
                            className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-left hover:bg-teal-50"
                          >
                            <span className="font-medium text-slate-900">{m.name}</span>
                            <span className="text-xs text-slate-500">{m.dosage}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {searchResults.tests.length > 0 && (
                      <div>
                        <p className="mb-1 px-2 text-[11px] font-bold tracking-wider text-slate-400 uppercase">Lab Tests</p>
                        {searchResults.tests.map((l) => (
                          <button
                            key={l.id}
                            type="button"
                            onMouseDown={() => navigate('/app/labs')}
                            className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-left hover:bg-teal-50"
                          >
                            <span className="font-medium text-slate-900">{l.name}</span>
                            <span className="text-xs font-semibold text-teal-700">₹{l.price}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {searchResults.records.length > 0 && (
                      <div>
                        <p className="mb-1 px-2 text-[11px] font-bold tracking-wider text-slate-400 uppercase">Records</p>
                        {searchResults.records.map((r) => (
                          <button
                            key={r.id}
                            type="button"
                            onMouseDown={() => navigate('/app/records')}
                            className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-left hover:bg-teal-50"
                          >
                            <span className="font-medium text-slate-900">{r.title}</span>
                            <span className="text-xs text-slate-500">{r.category}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {state.lightweightMode && (
              <span
                className="hidden items-center gap-1 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800 sm:inline-flex"
                title="Lightweight low-network mode enabled"
              >
                <WifiLow className="h-3.5 w-3.5" />
                {t.header.lightModeActive}
              </span>
            )}

            {/* Quick Language Selector */}
            <div className="hidden items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 sm:flex" role="group" aria-label="Language switcher">
              {(['en', 'te', 'hi'] as Language[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLanguage(code)}
                  className={`rounded-lg px-2 py-1 text-xs font-semibold transition-colors ${
                    state.language === code
                      ? 'bg-white text-teal-800 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                  title={LANGUAGE_META[code].label}
                >
                  {LANGUAGE_META[code].short}
                </button>
              ))}
            </div>

            {/* Family Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setFamilyMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2 py-1.5 text-left transition-colors hover:border-teal-500 sm:px-3"
                aria-label="Switch active family member"
              >
                <span
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{ backgroundColor: activeMember.avatarColor }}
                >
                  {activeMember.initials}
                </span>
                <span className="hidden leading-tight md:block">
                  <span className="block max-w-[110px] truncate text-xs font-bold text-slate-900">
                    {activeMember.name}
                  </span>
                  <span className="block text-[10px] text-slate-500">{activeMember.relationship}</span>
                </span>
                <ChevronDown className="hidden h-4 w-4 text-slate-400 sm:block" />
              </button>

              {familyMenuOpen && (
                <div
                  className="vivora-card animate-fade-in absolute top-full right-0 z-40 mt-2 w-64 p-2 shadow-xl"
                  onMouseLeave={() => setFamilyMenuOpen(false)}
                >
                  <p className="px-2.5 py-1.5 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                    {t.header.viewingFor}
                  </p>
                  <div className="space-y-1">
                    {state.familyMembers.map((member) => {
                      const isActive = member.id === activeMember.id;
                      return (
                        <button
                          key={member.id}
                          type="button"
                          onClick={() => {
                            setActiveMember(member.id);
                            setFamilyMenuOpen(false);
                          }}
                          className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors ${
                            isActive ? 'bg-teal-50 text-teal-900' : 'hover:bg-slate-50'
                          }`}
                        >
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                            style={{ backgroundColor: member.avatarColor }}
                          >
                            {member.initials}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold">{member.name}</p>
                            <p className="text-xs text-slate-500">
                              {member.relationship} · {member.age} yrs · {member.bloodGroup}
                            </p>
                          </div>
                          {isActive && <span className="h-2 w-2 rounded-full bg-teal-600" />}
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-2 border-t border-slate-100 pt-2">
                    <Link
                      to="/app/family"
                      onClick={() => setFamilyMenuOpen(false)}
                      className="block rounded-xl px-2.5 py-2 text-center text-xs font-semibold text-teal-700 hover:bg-teal-50"
                    >
                      Manage Family Profiles →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Notifications */}
            <Link
              to="/app/notifications"
              className="relative rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:border-teal-500 hover:text-teal-700"
              aria-label={`Notifications (${unreadCount} unread)`}
            >
              <Bell className="h-4.5 w-4.5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </Link>

            <Link
              to="/app/support"
              className="hidden rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:border-teal-500 hover:text-teal-700 sm:inline-flex"
              aria-label={t.header.help}
              title={t.header.help}
            >
              <HelpCircle className="h-4.5 w-4.5" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-700 lg:hidden"
              aria-label="Open more services menu"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-24 sm:px-6 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        className="fixed right-0 bottom-0 left-0 z-30 flex items-center justify-around border-t border-slate-200 bg-white px-2 py-2 lg:hidden"
        aria-label="Mobile navigation"
      >
        {primaryNav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[11px] font-semibold ${
                isActive ? 'text-teal-700' : 'text-slate-500'
              }`
            }
          >
            <item.icon className="h-5 w-5" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Mobile More Services Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px] lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="flex h-full w-80 max-w-[88vw] flex-col bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 p-4">
              <VivoraLogo tagline={t.brandTagline} />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="border-b border-slate-100 p-4">
              <p className="mb-2 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                Language
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(['en', 'te', 'hi'] as Language[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLanguage(code)}
                    className={`rounded-xl border py-2 text-xs font-semibold ${
                      state.language === code
                        ? 'border-teal-600 bg-teal-50 text-teal-800'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    {LANGUAGE_META[code].native}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 space-y-1 overflow-y-auto p-3">
              <p className="mb-2 px-3 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                {t.servicesHeading}
              </p>
              {servicesNav.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={navLinkClass}
                >
                  <item.icon className="h-4.5 w-4.5 shrink-0" />
                  <span className="flex-1">{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[11px] font-bold text-white">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        </div>
      )}

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
