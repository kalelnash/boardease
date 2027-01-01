import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth, roleHome } from '../auth';
import Field from '../components/Field';
import { toast } from '../lib/toast';
import { User, Mail, Loader2, ArrowRight, UserRound, Store } from '../components/icons';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const next = searchParams.get('next');
  const safeNext = next && next.startsWith('/') && !next.startsWith('//') ? next : null;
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
      const res = await register({ name: form.name, email: form.email, password: form.password, role: form.role });
      toast.success('Account created');
      navigate(res.role === 'student' && safeNext ? safeNext : roleHome(res.role));
    } catch (err) {
      toast.error('Registration failed');
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-5 pb-16 pt-8">
      <div className="mb-8 text-center">
        <img src="/tupistay_kubo.png" alt="TupiStay" className="mx-auto mb-4 h-20 w-20 rounded-full object-cover shadow-lg ring-4 ring-brand-500/20" />
        <h1 className="text-4xl font-extrabold tracking-tight text-navy-900 dark:text-white">
          Find your next <span className="text-brand-500">home</span>
        </h1>
        <p className="mt-2 text-sm font-medium text-slate-500 dark:text-slate-400">Create your free TupiStay account — takes a minute.</p>
      </div>
      <form onSubmit={submit} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-7 shadow-lg dark:border-slate-700 dark:bg-navy-900">
        <Field label="Full name" icon={User} required value={form.name} onChange={set('name')} />
        <Field label="Email" icon={Mail} type="email" required value={form.email} onChange={set('email')} />
        <Field label="Password (8+ characters)" icon={UserRound} type="password" required minLength={8} value={form.password} onChange={set('password')} />
        <Field label="Confirm password" icon={UserRound} type="password" required minLength={8} value={form.confirm} onChange={set('confirm')} />
        <Field as="select" label="I am a…" icon={Store} value={form.role} onChange={set('role')}>
          <option value="student">Student (looking for a room)</option>
          <option value="owner">Boarding house owner</option>
        </Field>
        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 dark:bg-red-500/10 dark:text-red-300">{error}</p>}
        <button disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-600 active:scale-[0.98] disabled:opacity-60">
          {busy ? <Loader2 size={17} className="animate-spin" /> : <ArrowRight size={17} />}
          {busy ? 'Creating…' : 'Sign up'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm font-medium text-slate-500 dark:text-slate-400">
        Already have an account? <Link to={`/login${safeNext ? `?next=${encodeURIComponent(safeNext)}` : ''}`} className="font-bold text-brand-600 underline underline-offset-4 dark:text-brand-400">Log in</Link>
      </p>
    </div>
  );
}
