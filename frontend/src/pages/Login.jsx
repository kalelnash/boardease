import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import PasswordInput from '../components/PasswordInput';
import { Home as HomeIcon, Mail, Loader2, ArrowRight } from 'lucide-react';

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

  const input = 'mt-1 w-full rounded-md border border-stone-300 bg-white px-3 py-2.5 focus:border-lagoon-500 focus:outline-none focus:ring-1 focus:ring-lagoon-500';
  const label = 'block text-sm font-medium text-stone-600';

  return (
    <div className="mx-auto max-w-sm py-12">
      <div className="mb-8 text-center">
        <p className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-lagoon-700 text-white">
          <HomeIcon size={22} />
        </p>
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-lagoon-950">Welcome back</h1>
        <p className="mt-1 text-sm text-stone-500">Log in to reserve or manage your listings.</p>
      </div>
      <form onSubmit={submit} className="space-y-4 rounded-3xl border border-lagoon-100 bg-cream p-6 shadow-md">
        <label className={label}>
          <span className="flex items-center gap-1.5"><Mail size={14} /> Email</span>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={input} placeholder="you@example.com" />
        </label>
        <label className={label}>
          Password
          <PasswordInput required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <button disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-lagoon-700 py-2.5 font-semibold text-white hover:bg-lagoon-800 disabled:opacity-60">
          {busy ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />}
          {busy ? 'Logging in…' : 'Log in'}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-stone-500">
        New to BoardEase? <Link to="/register" className="font-semibold text-lagoon-700 underline">Create an account</Link>
      </p>
    </div>
  );
}
