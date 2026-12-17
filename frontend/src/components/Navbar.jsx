import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { useConfirm } from './ConfirmDialog';
import { House, MapPinned, Ticket, Store, BadgeCheck, LogOut, KeyRound, UserPlus, Menu, X } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { confirm, dialog } = useConfirm();
  const [open, setOpen] = useState(false);

  const linkClass = ({ isActive }) =>
    'flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-bold transition ' +
    (isActive ? 'bg-lagoon-100 text-lagoon-800' : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900');

  const mobileLinkClass = ({ isActive }) =>
    'flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition ' +
    (isActive ? 'bg-lagoon-100 text-lagoon-800' : 'text-stone-600 hover:bg-stone-100');

  const close = () => setOpen(false);

  const doLogout = async () => {
    close();
    if (!(await confirm('Log out of your BoardEase account?'))) return;
    await logout();
    navigate('/');
  };

  const authLinks = user ? (
    <>
      {user.role === 'student' && <NavLink to="/reservations" onClick={close} className={mobileLinkClass}><Ticket size={16} /> My Reservations</NavLink>}
      {user.role === 'owner' && <NavLink to="/my-listings" onClick={close} className={mobileLinkClass}><Store size={16} /> My Listings</NavLink>}
      {user.role === 'admin' && <NavLink to="/admin" onClick={close} className={mobileLinkClass}><BadgeCheck size={16} /> Admin</NavLink>}
      <button onClick={doLogout} className="flex w-full items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-stone-600 hover:bg-stone-100">
        <LogOut size={16} /> Log out ({user.name})
      </button>
    </>
  ) : (
    <>
      <NavLink to="/login" onClick={close} className={mobileLinkClass}><KeyRound size={16} /> Log in</NavLink>
      <NavLink to="/register" onClick={close} className={mobileLinkClass}><UserPlus size={16} /> Sign up</NavLink>
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-lagoon-100 bg-cream/90 backdrop-blur">
      <nav className="mx-auto flex w-full max-w-6xl items-center gap-1 px-4 py-2.5">
        <Link to="/" onClick={close} className="mr-3 flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-lagoon-700 text-white shadow-md shadow-lagoon-700/30">
            <House size={18} strokeWidth={2.2} />
          </span>
          <span className="font-display text-xl font-extrabold tracking-tight text-lagoon-950">BoardEase</span>
        </Link>
        <div className="hidden items-center gap-1 md:flex">
          <NavLink to="/" end className={linkClass}><House size={15} /> Home</NavLink>
          <NavLink to="/map" className={linkClass}><MapPinned size={15} /> Map</NavLink>
        </div>
        <div className="ml-auto hidden items-center gap-2 md:flex">
          {user ? (
            <>
              {user.role === 'student' && <NavLink to="/reservations" className={linkClass}><Ticket size={15} /> Reservations</NavLink>}
              {user.role === 'owner' && <NavLink to="/my-listings" className={linkClass}><Store size={15} /> My Listings</NavLink>}
              {user.role === 'admin' && <NavLink to="/admin" className={linkClass}><BadgeCheck size={15} /> Admin</NavLink>}
              <span className="hidden max-w-32 truncate px-2 text-sm font-bold text-stone-500 lg:inline" title={user.email}>{user.name}</span>
              <button onClick={doLogout}
                className="flex items-center gap-1.5 rounded-full bg-stone-200/70 px-3.5 py-2 text-sm font-bold text-stone-700 hover:bg-stone-300">
                <LogOut size={15} /> Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}><KeyRound size={15} /> Log in</NavLink>
              <NavLink to="/register" className="flex items-center gap-1.5 rounded-full bg-coral-500 px-4 py-2 text-sm font-extrabold text-white shadow-md shadow-coral-500/30 hover:bg-coral-600">
                <UserPlus size={15} /> Sign up
              </NavLink>
            </>
          )}
        </div>
        <button
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="ml-auto flex h-10 w-10 items-center justify-center rounded-xl text-lagoon-800 hover:bg-lagoon-50 md:hidden"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>
      {open && (
        <div className="border-t border-lagoon-100 bg-cream px-4 pb-4 pt-2 md:hidden">
          <div className="flex flex-col gap-1">
            <NavLink to="/" end onClick={close} className={mobileLinkClass}><House size={16} /> Home</NavLink>
            <NavLink to="/map" onClick={close} className={mobileLinkClass}><MapPinned size={16} /> Map</NavLink>
            {authLinks}
          </div>
        </div>
      )}
      {dialog}
    </header>
  );
}
