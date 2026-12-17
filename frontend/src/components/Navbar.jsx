import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { useConfirm } from './ConfirmDialog';
import ThemeToggle from './ThemeToggle';
import { LogOut, Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/map', label: 'Map' },
  { to: '/rooms', label: 'Rooms' },
  { to: '/favorites', label: 'Favorites' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { confirm, dialog } = useConfirm();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const overHero = pathname === '/' && !scrolled && !open;

  const linkClass = ({ isActive }) =>
    'relative px-4 py-2 text-sm font-semibold transition ' +
    (isActive
      ? 'text-brand-500 after:absolute after:inset-x-4 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-brand-500'
      : overHero
        ? 'text-white/90 hover:text-white'
        : 'text-navy-700 hover:text-brand-500 dark:text-slate-300 dark:hover:text-brand-400');

  const mobileLinkClass = ({ isActive }) =>
    'block rounded-xl px-4 py-3 text-sm font-semibold transition ' +
    (isActive ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400' : 'text-navy-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800');

  const close = () => setOpen(false);

  const doLogout = async () => {
    close();
    if (!(await confirm('Log out of your TupiStay account?'))) return;
    await logout();
    navigate('/');
  };

  const roleLink = user?.role === 'owner' ? { to: '/my-listings', label: 'My Listings' }
    : user?.role === 'student' ? { to: '/reservations', label: 'My Reservations' }
    : user?.role === 'admin' ? { to: '/admin', label: 'Admin' } : null;

  return (
    <header className={
      overHero
        ? 'fixed inset-x-0 top-0 z-40 transition-colors duration-300'
        : 'fixed inset-x-0 top-0 z-40 transition-colors duration-300 shadow-md border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-navy-950/90'
    }>
      <nav className="mx-auto flex w-full max-w-[1400px] items-center gap-4 px-5 py-4 lg:px-[60px]">
        <Link to="/" onClick={close} className="flex items-center gap-2.5">
          <img src="/tupistay_kubo.png" alt="TupiStay logo" className="h-11 w-11 rounded-full object-cover shadow-md" />
          <span className={`font-display text-2xl font-extrabold tracking-tight ${overHero ? 'text-white' : 'text-navy-900 dark:text-white'}`}>
            TupiStay
          </span>
        </Link>

        <div className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 md:flex">
          {NAV_LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>{l.label}</NavLink>
          ))}
        </div>

        <div className="ml-auto hidden items-center gap-3 md:flex">
          <ThemeToggle onHero={overHero} />
          {user ? (
            <>
              {roleLink && (
                <NavLink
                  to={roleLink.to}
                  className={({ isActive }) =>
                    'rounded-full px-4 py-2 text-sm font-semibold transition ' +
                    (isActive
                      ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400'
                      : overHero
                        ? 'text-white/90 hover:text-white'
                        : 'text-navy-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800')
                  }
                >
                  {roleLink.label}
                </NavLink>
              )}
              <span className={`max-w-36 truncate px-1 text-sm font-semibold ${overHero ? 'text-white/90' : 'text-navy-700 dark:text-slate-300'}`} title={user.email}>
                {user.name}
              </span>
              <button
                onClick={doLogout}
                className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  overHero
                    ? 'border border-white/40 text-white hover:bg-white/10'
                    : 'border border-slate-300 text-navy-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <LogOut size={15} /> Log out
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  'rounded-full px-4 py-2 text-sm font-semibold transition ' +
                  (isActive ? 'text-brand-500' : overHero ? 'text-white/90 hover:text-white' : 'text-navy-700 hover:text-brand-500 dark:text-slate-200 dark:hover:text-brand-400')
                }
              >
                Login
              </NavLink>
              <NavLink
                to="/register"
                className="rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-brand-500/30 transition hover:bg-brand-600"
              >
                Register
              </NavLink>
            </>
          )}
        </div>

        <div className="ml-auto flex items-center gap-2 md:hidden">
          <ThemeToggle onHero={overHero} />
          <button
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            className={`flex h-10 w-10 items-center justify-center rounded-full ${overHero ? 'text-white hover:bg-white/10' : 'text-navy-800 hover:bg-slate-100 dark:text-white dark:hover:bg-slate-800'}`}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {open && (
        <div className={`border-t px-5 pb-5 pt-2 md:hidden ${overHero ? 'border-white/20 bg-navy-950/80 backdrop-blur' : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-navy-950'}`}>
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} onClick={close} className={mobileLinkClass}>{l.label}</NavLink>
            ))}
            {user ? (
              <>
                {roleLink && <NavLink to={roleLink.to} onClick={close} className={mobileLinkClass}>{roleLink.label}</NavLink>}
                <div className="mt-1 flex items-center justify-between rounded-xl bg-slate-100 px-4 py-3 dark:bg-slate-800">
                  <span className="truncate text-sm font-semibold text-navy-800 dark:text-slate-200">{user.name}</span>
                  <button onClick={doLogout} className="flex items-center gap-1.5 text-sm font-semibold text-brand-600 dark:text-brand-400">
                    <LogOut size={15} /> Log out
                  </button>
                </div>
              </>
            ) : (
              <div className="mt-2 flex gap-2">
                <NavLink to="/login" onClick={close} className="flex-1 rounded-full border border-slate-300 py-2.5 text-center text-sm font-semibold text-navy-700 dark:border-slate-700 dark:text-slate-200">Login</NavLink>
                <NavLink to="/register" onClick={close} className="flex-1 rounded-full bg-brand-500 py-2.5 text-center text-sm font-bold text-white">Register</NavLink>
              </div>
            )}
          </div>
        </div>
      )}
      {dialog}
    </header>
  );
}
