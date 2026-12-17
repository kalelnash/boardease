import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { useConfirm } from './ConfirmDialog';
import { House, MapPinned, Ticket, Store, BadgeCheck, LogOut, KeyRound, UserPlus } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { confirm, dialog } = useConfirm();

  const linkClass = ({ isActive }) =>
    'flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-bold transition ' +
    (isActive ? 'bg-pine-100 text-pine-800' : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900');

  const doLogout = async () => {
    if (!(await confirm('Log out of your BoardEase account?'))) return;
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-pine-100 bg-cream/90 backdrop-blur">
      <nav className="mx-auto flex w-full max-w-6xl items-center gap-1 px-4 py-2.5">
        <Link to="/" className="mr-3 flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-pine-700 text-white shadow-md shadow-pine-700/30">
            <House size={18} strokeWidth={2.2} />
          </span>
          <span className="font-display text-xl font-extrabold tracking-tight text-pine-950">BoardEase</span>
        </Link>
        <NavLink to="/" end className={linkClass}><House size={15} /> Home</NavLink>
        <NavLink to="/map" className={linkClass}><MapPinned size={15} /> Map</NavLink>
        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <>
              {user.role === 'student' && <NavLink to="/reservations" className={linkClass}><Ticket size={15} /> Reservations</NavLink>}
              {user.role === 'owner' && <NavLink to="/my-listings" className={linkClass}><Store size={15} /> My Listings</NavLink>}
              {user.role === 'admin' && <NavLink to="/admin" className={linkClass}><BadgeCheck size={15} /> Admin</NavLink>}
              <span className="hidden max-w-32 truncate px-2 text-sm font-bold text-stone-500 sm:inline" title={user.email}>{user.name}</span>
              <button
                onClick={doLogout}
                className="flex items-center gap-1.5 rounded-full bg-stone-200/70 px-3.5 py-2 text-sm font-bold text-stone-700 hover:bg-stone-300"
              >
                <LogOut size={15} /> Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}><KeyRound size={15} /> Log in</NavLink>
              <NavLink to="/register" className="flex items-center gap-1.5 rounded-full bg-pine-700 px-4 py-2 text-sm font-extrabold text-white shadow-md shadow-pine-700/30 hover:bg-pine-800">
                <UserPlus size={15} /> Sign up
              </NavLink>
            </>
          )}
        </div>
      </nav>
      {dialog}
    </header>
  );
}
