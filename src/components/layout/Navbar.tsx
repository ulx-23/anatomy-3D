import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Box,
  ClipboardCheck,
  Compass,
  Info,
  Menu,
  Search,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/beranda', label: 'Beranda', icon: Compass },
  { to: '/materi', label: 'Materi Anatomi', icon: BookOpen },
  { to: '/explorer', label: '3D Explorer', icon: Box },
  { to: '/pencarian', label: 'Pencarian', icon: Search },
  { to: '/kuis', label: 'Kuis', icon: ClipboardCheck },
  { to: '/tentang', label: 'Tentang', icon: Info },
];

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      to="/"
      className="group inline-flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-[#60A5FA] rounded-lg"
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1976D2] text-white shadow-sm ring-1 ring-white/20 group-hover:bg-[#1E88E5] transition-colors">
        <svg viewBox="0 0 32 32" fill="none" className="h-5 w-5" aria-hidden="true">
          <path
            d="M16 3.5L27 9.8V22.2L16 28.5L5 22.2V9.8L16 3.5Z"
            stroke="currentColor"
            strokeWidth="2"
            fill="currentColor"
            fillOpacity="0.18"
          />
          <path
            d="M16 3.5V16M16 16L27 9.8M16 16L5 9.8M16 16V28.5"
            stroke="#BAE6FD"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="16" cy="11.5" r="2" fill="#FFFFFF" />
        </svg>
      </div>
      <div className="flex flex-col">
        <span className="font-['Poppins'] text-sm sm:text-base font-bold tracking-tight text-white leading-none">
          ANATOMY <span className="text-[#60A5FA]">3D</span>
        </span>
        {!compact && (
          <span className="mt-0.5 text-[10px] font-medium tracking-wider uppercase text-slate-300/80 leading-none hidden sm:block">
            Explore The Human Body
          </span>
        )}
      </div>
    </Link>
  );
}

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const isExplorerRoute = location.pathname.startsWith('/explorer');

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#101C2C]/96 backdrop-blur-md text-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandLogo />

        {/* Desktop Nav */}
        <nav aria-label="Navigasi Utama" className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs xl:text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#1976D2] text-white shadow-xs'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Desktop Quick Action */}
        <div className="hidden lg:flex items-center gap-2.5">
          {isExplorerRoute ? (
            <Link
              to="/kuis"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-[#1976D2] hover:text-white hover:border-[#1976D2] transition-colors"
            >
              <ClipboardCheck className="h-3.5 w-3.5 text-[#60A5FA]" />
              <span>Evaluasi Kuis</span>
            </Link>
          ) : (
            <Link
              to="/explorer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#1976D2] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#1E88E5] transition-colors"
            >
              <Box className="h-3.5 w-3.5" />
              <span>Buka Atlas 3D</span>
            </Link>
          )}
        </div>

        {/* Mobile Quick Search & Menu Button */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            to="/pencarian"
            aria-label="Cari organ"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-slate-200 hover:bg-white/15 hover:text-white transition-colors"
          >
            <Search className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/15 transition-colors"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Navigasi Seluler"
          className="border-t border-white/10 bg-[#101C2C] px-4 pt-3 pb-5 lg:hidden shadow-2xl"
        >
          <div className="grid grid-cols-1 gap-1.5">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#1976D2] text-white'
                      : 'text-slate-200 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}
          </div>
          <div className="mt-4 pt-3 border-t border-white/10">
            <Link
              to="/explorer"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1976D2] px-4 py-3 text-sm font-semibold text-white hover:bg-[#135CA8] transition-colors"
            >
              <Box className="h-4 w-4" />
              <span>Jelajahi Anatomi 3D Sekarang</span>
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
