import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { Home as HomeIcon, Map, ClipboardList, Building2, ShieldCheck, LogOut, LogIn, UserPlus } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const linkClass = ({ isActive }) =>
    'flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition ' +
    (isActive ? 'bg-pine-100 text-pine-800' : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900');

  return (
    <header className="sticky top-0 z-40 border-b border-pine-100 bg-paper/90 backdrop-blur">
      <nav className="mx-auto flex w-full max-w-6xl items-center gap-1 px-4 py-2.5">
        <Link to="/" className="mr-3 flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-pine-700 text-white shadow-sm">
            <HomeIcon size={18} />
          </span>
          <span className="font-display text-xl font-semibold text-pine-950">BoardEase</span>
        </Link>
        <NavLink to="/" end className={linkClass}><HomeIcon size={15} /> Home</NavLink>
        <NavLink to="/map" className={linkClass}><Map size={15} /> Map</NavLink>
        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <>
              {user.role === 'student' && <NavLink to="/reservations" className={linkClass}><ClipboardList size={15} /> Reservations</NavLink>}
              {user.role === 'owner' && <NavLink to="/my-listings" className={linkClass}><Building2 size={15} /> My Listings</NavLink>}
              {user.role === 'admin' && <NavLink to="/admin" className={linkClass}><ShieldCheck size={15} /> Admin</NavLink>}
              <span className="hidden max-w-32 truncate px-2 text-sm font-medium text-stone-500 sm:inline" title={user.email}>{user.name}</span>
              <button
                onClick={async () => { await logout(); navigate('/'); }}
                className="flex items-center gap-1.5 rounded-full bg-stone-200/70 px-3.5 py-2 text-sm font-medium text-stone-700 hover:bg-stone-300"
              >
                <LogOut size={15} /> Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}><LogIn size={15} /> Log in</NavLink>
              <NavLink to="/register" className="flex items-center gap-1.5 rounded-full bg-pine-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-pine-800">
                <UserPlus size={15} /> Sign up
              </NavLink>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
