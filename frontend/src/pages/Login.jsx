import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import PasswordInput from '../components/PasswordInput';
import { Mail, Loader2, ArrowRight, KeyRound } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const input = 'mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-navy-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-navy-950 dark:text-white';
  const label = 'block text-sm font-bold text-navy-800 dark:text-slate-200';

  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <div className="mb-8 text-center">
        <img src="/tupistay_kubo.png" alt="TupiStay" className="mx-auto mb-4 h-20 w-20 rounded-full object-cover shadow-lg ring-4 ring-brand-500/20" />
        <h1 className="text-4xl font-extrabold tracking-tight text-navy-900 dark:text-white">
          Welcome <span className="text-brand-500">back</span>
        </h1>
        <p className="mt-2 text-sm font-medium text-slate-500 dark:text-slate-400">Log in to reserve a room or manage your listings.</p>
      </div>
      <form onSubmit={submit} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-7 shadow-lg dark:border-slate-700 dark:bg-navy-900">
        <label className={label}>
          <span className="flex items-center gap-1.5"><Mail size={14} className="text-brand-500" /> Email</span>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={input} placeholder="you@example.com" />
        </label>
        <label className={label}>
          <span className="flex items-center gap-1.5"><KeyRound size={14} className="text-brand-500" /> Password</span>
          <PasswordInput required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 dark:bg-red-500/10 dark:text-red-300">{error}</p>}
        <button disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-600 active:scale-[0.98] disabled:opacity-60">
          {busy ? <Loader2 size={17} className="animate-spin" /> : <ArrowRight size={17} />}
          {busy ? 'Logging in…' : 'Log in'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm font-medium text-slate-500 dark:text-slate-400">
        New to TupiStay? <Link to="/register" className="font-bold text-brand-600 underline underline-offset-4 dark:text-brand-400">Create an account</Link>
      </p>
    </div>
  );
}
