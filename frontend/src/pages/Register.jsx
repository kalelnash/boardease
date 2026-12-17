import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import PasswordInput from '../components/PasswordInput';
import { User, Mail, Loader2, ArrowRight, UserRound, Store } from 'lucide-react';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', role: 'student' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await register({ name: form.name, email: form.email, password: form.password, role: form.role });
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
          Find your next <span className="text-brand-500">home</span>
        </h1>
        <p className="mt-2 text-sm font-medium text-slate-500 dark:text-slate-400">Create your free TupiStay account — takes a minute.</p>
      </div>
      <form onSubmit={submit} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-7 shadow-lg dark:border-slate-700 dark:bg-navy-900">
        <label className={label}>
          <span className="flex items-center gap-1.5"><User size={14} className="text-brand-500" /> Full name</span>
          <input required value={form.name} onChange={set('name')} className={input} placeholder="Juan Dela Cruz" />
        </label>
        <label className={label}>
          <span className="flex items-center gap-1.5"><Mail size={14} className="text-brand-500" /> Email</span>
          <input type="email" required value={form.email} onChange={set('email')} className={input} placeholder="you@example.com" />
        </label>
        <label className={label}>
          <span className="flex items-center gap-1.5"><UserRound size={14} className="text-brand-500" /> Password (8+ characters)</span>
          <PasswordInput required minLength={8} value={form.password} onChange={set('password')} />
        </label>
        <label className={label}>
          <span className="flex items-center gap-1.5"><UserRound size={14} className="text-brand-500" /> Confirm password</span>
          <PasswordInput required minLength={8} value={form.confirm} onChange={set('confirm')} />
        </label>
        <label className={label}>
          <span className="flex items-center gap-1.5"><Store size={14} className="text-brand-500" /> I am a…</span>
          <select value={form.role} onChange={set('role')} className={input}>
            <option value="student">Student (looking for a room)</option>
            <option value="owner">Boarding house owner</option>
          </select>
        </label>
        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 dark:bg-red-500/10 dark:text-red-300">{error}</p>}
        <button disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-600 active:scale-[0.98] disabled:opacity-60">
          {busy ? <Loader2 size={17} className="animate-spin" /> : <ArrowRight size={17} />}
          {busy ? 'Creating…' : 'Sign up'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm font-medium text-slate-500 dark:text-slate-400">
        Already have an account? <Link to="/login" className="font-bold text-brand-600 underline underline-offset-4 dark:text-brand-400">Log in</Link>
      </p>
    </div>
  );
}
