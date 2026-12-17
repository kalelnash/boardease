import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const linkClass = ({ isActive }) =>
    'px-3 py-2 rounded-md text-sm font-medium ' +
    (isActive ? 'bg-emerald-100 text-emerald-800' : 'text-slate-600 hover:bg-slate-100');

  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex w-full max-w-6xl items-center gap-2 px-4 py-3">
        <Link to="/" className="mr-4 text-lg font-bold text-emerald-700">BoardEase</Link>
        <NavLink to="/" end className={linkClass}>Home</NavLink>
        <NavLink to="/map" className={linkClass}>Map</NavLink>
        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <>
              {user.role === 'student' && <NavLink to="/reservations" className={linkClass}>My Reservations</NavLink>}
              {user.role === 'owner' && <NavLink to="/my-listings" className={linkClass}>My Listings</NavLink>}
              {user.role === 'admin' && <NavLink to="/admin" className={linkClass}>Admin</NavLink>}
              <span className="hidden px-2 text-sm text-slate-500 sm:inline">{user.name}</span>
              <button
                onClick={async () => { await logout(); navigate('/'); }}
                className="rounded-md bg-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-300"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>Log in</NavLink>
              <NavLink to="/register" className="rounded-md bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700">Sign up</NavLink>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
