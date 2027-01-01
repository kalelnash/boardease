import { Link } from 'react-router-dom';
import { roleHome, useAuth } from '../auth';
import { Lock } from '../components/icons';

export default function Forbidden() {
  const { user } = useAuth();
  const home = roleHome(user?.role);
  return (
    <div className="mx-auto max-w-md px-5 py-24 text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-100 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
        <Lock size={28} />
      </span>
      <p className="mt-6 text-6xl font-extrabold text-brand-500">403</p>
      <h1 className="mt-2 text-2xl font-extrabold text-navy-900 dark:text-white">Access restricted</h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
        Your account doesn't have permission to open this page.
      </p>
      <div className="mt-6 flex items-center justify-center gap-3">
        <Link to={home} className="rounded-xl bg-brand-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-600">
          Go to my dashboard
        </Link>
        <Link to="/rooms" className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-bold text-navy-700 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800">
          Browse rooms
        </Link>
      </div>
    </div>
  );
}
