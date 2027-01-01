import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { api } from '../api';
import { useConfirm } from './ConfirmDialog';
import ThemeToggle from './ThemeToggle';
import NotificationsBell from './NotificationsBell';
import { toast } from '../lib/toast';
import { LogOut, Menu, X } from './icons';

const PUBLIC_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/map', label: 'Map' },
  { to: '/rooms', label: 'Rooms' },
];
const GUEST_LINKS = [
  { to: '/#about', label: 'About', hash: 'about' },
  { to: '/#contact', label: 'Contact', hash: 'contact' },
];
const ROLE_LINKS = {
  student: [
    { to: '/favorites', label: 'Favorites' },
    { to: '/reservations', label: 'My Reservations' },
  ],
  owner: [{ to: '/my-listings', label: 'My Listings' }],
  admin: [{ to: '/admin', label: 'Admin Dashboard' }],
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { confirm, dialog } = useConfirm();
  const [open, setOpen] = useState(false);
  const { pathname, hash } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const overHero = pathname === '/' && !scrolled && !open;

  // Pending reservation-request count for owners (badge on "My Listings")
  const [pendingCount, setPendingCount] = useState(0);
  useEffect(() => {
    if (user?.role !== 'owner') return;
    let alive = true;
    api('reservations/inbox.php?status=pending')
      .then((rows) => { if (alive && Array.isArray(rows)) setPendingCount(rows.length); })
      .catch(() => {});
    return () => { alive = false; };
  }, [user?.role, pathname]);

  const badge = pendingCount > 0 && user?.role === 'owner' && (
    <span className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[11px] font-bold text-white">
      {pendingCount > 99 ? '99+' : pendingCount}
    </span>
  );

  const linkClass = ({ isActive }) =>
    'relative rounded-full px-4 py-2 text-sm font-semibold transition ' +
    (isActive
      ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400'
      : overHero
        ? 'text-white/90 hover:bg-white/10 hover:text-white'
        : 'text-navy-700 hover:bg-slate-100 hover:text-brand-600 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-brand-400');

  const mobileLinkClass = ({ isActive }) =>
    'block rounded-xl px-4 py-3 text-sm font-semibold transition ' +
    (isActive ? 'bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400' : 'text-navy-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800');

  const close = () => setOpen(false);

  const goToSection = (section) => (e) => {
    e.preventDefault();
    close();
    navigate({ pathname: '/', hash: `#${section}` });
    let attempts = 0;
    const scroll = () => {
      const target = document.getElementById(section);
      if (target) {
        target.scrollIntoView({ behavior: 'auto', block: 'start' });
      } else if (attempts++ < 20) {
        setTimeout(scroll, 50);
      }
    };
    scroll();
  };

  const doLogout = async () => {
    close();
    if (!(await confirm('Log out of your TupiStay account?'))) return;
    try {
      await logout();
      toast.success('Logged out');
      navigate('/');
    } catch {
      toast.error('Logout failed');
    }
  };

  // Nav links per role: guests get About/Contact; logged-in users get role links
  // (About/Contact stay reachable via the footer).
  const links = !user
    ? [...PUBLIC_LINKS, ...GUEST_LINKS]
    : user.role === 'admin'
      ? ROLE_LINKS.admin
      : [...PUBLIC_LINKS, ...(ROLE_LINKS[user.role] ?? [])];

  return (
    <header className={
      overHero
        ? 'fixed inset-x-0 top-0 z-40 transition-colors duration-300'
        : 'fixed inset-x-0 top-0 z-40 border-b border-slate-200/80 bg-white/90 shadow-sm backdrop-blur-md transition-colors duration-300 dark:border-slate-800 dark:bg-navy-950/90'
    }>
      <nav className="mx-auto flex h-[72px] w-full max-w-[1400px] items-center gap-4 px-5 lg:gap-8 lg:px-[60px]">
        {/* Logo — far left */}
        <Link to="/" onClick={close} className="flex shrink-0 items-center gap-2.5">
          <img src="/tupistay_kubo.png" alt="TupiStay logo" className="h-10 w-10 rounded-full object-cover shadow-md ring-2 ring-brand-500/20" />
          <span className={`font-display text-2xl font-extrabold tracking-tight ${overHero ? 'text-white' : 'text-navy-900 dark:text-white'}`}>
            TupiStay
          </span>
        </Link>

        {/* Center nav — grouped, true center of available space */}
        <div className="hidden min-w-0 flex-1 items-center justify-center gap-1 md:flex">
          {links.map((l) => (
            l.hash ? (
              <Link key={l.to} to={l.to} onClick={goToSection(l.hash)} className={linkClass({ isActive: pathname === '/' && hash === `#${l.hash}` })}>{l.label}</Link>
            ) : (
              <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
                {l.label}{l.to === '/my-listings' && badge}
              </NavLink>
            )
          ))}
        </div>

        {/* Right controls — theme, account, logout grouped together */}
        <div className="ml-auto flex shrink-0 items-center gap-2 md:ml-0">
          <NotificationsBell onHero={overHero} />
          <div className="hidden md:block">
            <ThemeToggle onHero={overHero} />
          </div>
          {user ? (
            <div className="flex items-center gap-1.5">
              <span
                className={`hidden max-w-32 truncate px-2 text-sm font-semibold lg:block ${overHero ? 'text-white/90' : 'text-navy-700 dark:text-slate-300'}`}
                title={user.email}
              >
                {user.name}
              </span>
              <button
                onClick={doLogout}
                aria-label="Log out"
                title="Log out"
                className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
                  overHero
                    ? 'border border-white/40 text-white hover:bg-white/10'
                    : 'border border-slate-300 text-navy-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  'rounded-full px-4 py-2 text-sm font-semibold transition ' +
                  (isActive ? 'text-brand-500' : overHero ? 'text-white/90 hover:bg-white/10 hover:text-white' : 'text-navy-700 hover:text-brand-500 dark:text-slate-200 dark:hover:text-brand-400')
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
            </div>
          )}
          <button
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            className={`flex h-10 w-10 items-center justify-center rounded-full md:hidden ${overHero ? 'text-white hover:bg-white/10' : 'text-navy-800 hover:bg-slate-100 dark:text-white dark:hover:bg-slate-800'}`}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {open && (
        <div className={`border-t px-5 pb-5 pt-2 md:hidden ${overHero ? 'border-white/20 bg-navy-950/80 backdrop-blur' : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-navy-950'}`}>
          <div className="flex flex-col gap-1">
            {links.map((l) => (
              l.hash ? (
                <Link key={l.to} to={l.to} onClick={goToSection(l.hash)} className={mobileLinkClass({ isActive: pathname === '/' && hash === `#${l.hash}` })}>{l.label}</Link>
              ) : (
                <NavLink key={l.to} to={l.to} end={l.end} onClick={close} className={mobileLinkClass}>
                  {l.label}{l.to === '/my-listings' && badge}
                </NavLink>
              )
            ))}
            <div className="mt-2 flex items-center justify-between rounded-xl border border-slate-200 px-4 py-2.5 dark:border-slate-700">
              <span className="text-sm font-semibold text-navy-700 dark:text-slate-200">Theme</span>
              <ThemeToggle onHero={false} />
            </div>
            {user ? (
              <>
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
