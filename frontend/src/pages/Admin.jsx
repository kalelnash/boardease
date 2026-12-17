import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, invalidateListings } from '../api';
import { useConfirm } from '../components/ConfirmDialog';
import { Loader2, BadgeCheck, Clock, ExternalLink, Check, X, ShieldCheck } from 'lucide-react';

const STATUS_STYLE = {
  pending: 'bg-brand-50 text-brand-700 ring-1 ring-brand-200 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-500/30',
  verified: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30',
  rejected: 'bg-red-50 text-red-700 ring-1 ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-500/30',
};

const GENDER = { male: 'Male only', female: 'Female only', mixed: 'Mixed' };

export default function Admin() {
  const [pending, setPending] = useState([]);
  const [stale, setStale] = useState([]);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const { confirm, dialog } = useConfirm();

  const load = () => {
    api('admin/pending.php').then(setPending).catch((e) => setError(e.message));
    api('admin/stale.php').then(setStale).catch((e) => setError(e.message));
  };
  useEffect(load, []);

  const decide = async (id, action) => {
    const isVerify = action === 'verify';
    const msg = isVerify
      ? 'Verify this listing? It will become publicly visible.'
      : 'Reject this listing? The owner will see it as rejected.';
    if (!(await confirm(msg))) return;
    setBusyId(id);
    try {
      await api(`admin/${action}.php`, { method: 'POST', body: { listing_id: id } });
      invalidateListings();
      load();
    } catch (e) {
      alert(e.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="px-5 pb-16 pt-8 lg:px-[60px]">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-500">Admin</p>
        <h1 className="mt-1 text-4xl font-extrabold tracking-tight text-navy-900 dark:text-white">
          Listing <span className="text-brand-500">moderation</span>
        </h1>
        <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
          Review new listings before they go live, and keep an eye on homes that haven't been updated.
        </p>
      </div>
      {error && <p className="mb-4 font-semibold text-red-600">{error}</p>}

      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-2 text-xl font-extrabold text-navy-900 dark:text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500/10 text-brand-500">
            <BadgeCheck size={18} />
          </span>
          Pending review
          {pending.length > 0 && <span className="rounded-full bg-brand-500 px-3 py-0.5 text-xs font-bold text-white">{pending.length}</span>}
        </h2>
        <div className="space-y-3">
          {pending.length === 0 && (
            <p className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center text-sm font-medium text-slate-500 dark:border-slate-700 dark:bg-navy-900 dark:text-slate-400">
              Nothing pending — all caught up.
            </p>
          )}
          {pending.map((l) => (
            <div key={l.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-navy-900">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-extrabold text-navy-900 dark:text-white">{l.title}</p>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${STATUS_STYLE[l.status || 'pending'] ?? 'bg-slate-100 text-slate-500 dark:bg-slate-800'}`}>{l.status || 'pending'}</span>
                </div>
                <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
                  <span className="font-extrabold text-brand-600">₱{Number(l.price).toLocaleString()}</span>/mo
                  {' · '}{GENDER[l.gender_policy] ?? l.gender_policy}
                  {' · '}{l.total_slots} slots
                  {l.room_type && ` · ${l.room_type === 'solo' ? 'Solo' : 'Shared'}`}
                </p>
                <p className="mt-0.5 text-xs font-medium text-slate-400">by {l.owner_name} ({l.owner_email})</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link to={`/listing/${l.id}`}
                  className="flex items-center gap-1.5 rounded-lg border-2 border-slate-200 px-4 py-2 text-sm font-bold text-navy-700 transition hover:border-navy-300 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800">
                  <ExternalLink size={14} /> Preview
                </Link>
                <button onClick={() => decide(l.id, 'verify')} disabled={busyId === l.id}
                  className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-95 disabled:opacity-60">
                  {busyId === l.id ? <Loader2 size={14} className="animate-spin" /> : <Check size={15} />} Verify
                </button>
                <button onClick={() => decide(l.id, 'reject')} disabled={busyId === l.id}
                  className="flex items-center gap-1.5 rounded-lg border-2 border-red-200 bg-white px-4 py-2 text-sm font-bold text-red-600 transition hover:bg-red-50 active:scale-95 disabled:opacity-60 dark:border-red-500/40 dark:bg-navy-900 dark:text-red-400 dark:hover:bg-red-500/10">
                  {busyId === l.id ? <Loader2 size={14} className="animate-spin" /> : <X size={15} />} Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 flex items-center gap-2 text-xl font-extrabold text-navy-900 dark:text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500/10 text-brand-500">
            <Clock size={18} />
          </span>
          Stale listings
          <span className="text-sm font-semibold text-slate-400">no update in 14+ days</span>
        </h2>
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-navy-900">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-slate-500 dark:border-slate-700 dark:bg-navy-950 dark:text-slate-400">
                  <th className="px-5 py-3">Title</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Owner</th>
                  <th className="px-5 py-3">Last updated</th>
                </tr>
              </thead>
              <tbody>
                {stale.length === 0 && (
                  <tr><td colSpan="4" className="px-5 py-8 text-center font-medium text-slate-400">No stale listings — everything is fresh.</td></tr>
                )}
                {stale.map((l) => (
                  <tr key={l.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                    <td className="px-5 py-3 font-bold text-navy-900 dark:text-white">{l.title}</td>
                    <td className="px-5 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${STATUS_STYLE[l.status] ?? 'bg-slate-100 text-slate-500 dark:bg-slate-800'}`}>{l.status}</span>
                    </td>
                    <td className="px-5 py-3 font-medium text-slate-500 dark:text-slate-400">{l.owner_name}</td>
                    <td className="px-5 py-3 font-medium text-slate-500 dark:text-slate-400">{new Date(l.updated_at.replace(' ', 'T')).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
      {dialog}
    </div>
  );
}
