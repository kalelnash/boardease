import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { X, Heart, CalendarCheck, ShieldCheck } from './icons';
import { useAuthPromptOpen, closeLoginPrompt } from '../lib/authPrompt';

const PERKS = [
  [Heart, 'Save rooms to your favourites and revisit them anytime'],
  [CalendarCheck, 'Reserve a slot with one tap'],
  [ShieldCheck, 'Browse only admin-verified boarding houses'],
];

// "Members only" sign-in prompt shown when a guest attempts a
// login-required action (favorite, reserve, etc).
export default function AuthPrompt() {
  const open = useAuthPromptOpen();
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') closeLoginPrompt(); };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm" onClick={closeLoginPrompt} role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Members only"
        className="relative w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-7 text-center shadow-2xl dark:border-slate-700 dark:bg-navy-900"
        onClick={(e) => e.stopPropagation()}
      >
        <button ref={closeRef} onClick={closeLoginPrompt} aria-label="Close"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-navy-900 dark:hover:bg-slate-800 dark:hover:text-white">
          <X size={18} />
        </button>

        <img src="/tupistay_kubo.png" alt="TupiStay" className="mx-auto h-16 w-16 rounded-2xl object-cover shadow-lg ring-2 ring-brand-500/30" />

        <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-brand-500">Members only</p>
        <h2 className="mt-1 text-2xl font-extrabold text-navy-900 dark:text-white">Create your free account</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          Sign in to save favourites and reserve rooms — all in one place.
        </p>

        <ul className="mt-5 space-y-2.5 text-left">
          {PERKS.map(([Icon, text]) => (
            <li key={text} className="flex items-start gap-2.5 text-sm font-medium text-navy-800 dark:text-slate-200">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-500/15 text-brand-600 dark:text-brand-400">
                <Icon size={12} />
              </span>
              {text}
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-col gap-2.5">
          <Link to="/login" onClick={closeLoginPrompt}
            className="rounded-xl bg-brand-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600">
            Sign In
          </Link>
          <Link to="/register" onClick={closeLoginPrompt}
            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-navy-800 transition hover:bg-slate-50 dark:border-slate-600 dark:text-white dark:hover:bg-slate-800">
            Create Free Account
          </Link>
          <button onClick={closeLoginPrompt}
            className="mt-1 text-xs font-semibold text-slate-400 transition hover:text-slate-600 dark:hover:text-slate-300">
            Maybe later
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
