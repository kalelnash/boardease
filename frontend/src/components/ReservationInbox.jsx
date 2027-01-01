import { useEffect, useState } from 'react';
import { api, invalidateListings } from '../api';
import { useConfirm } from './ConfirmDialog';
import { toast } from '../lib/toast';
import { Loader2, Inbox, Check, X } from './icons';

export default function ReservationInbox({ onCount }) {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const { confirm, dialog } = useConfirm();

  const load = () => {
    api('reservations/inbox.php?status=pending')
      .then(setItems)
      .catch((e) => setError(e.message));
  };
  useEffect(load, []);
  useEffect(() => { onCount?.(items.length); }, [items, onCount]);

  const decide = async (id, decision) => {
    const msg = decision === 'approve'
      ? 'Approve this reservation? A slot will be marked as occupied.'
      : 'Decline this reservation? The student will see the declined status.';
    const ok = decision === 'approve'
      ? await confirm(msg)
      : await confirm(msg, { tone: 'danger' });
    if (!ok) return;
    setBusyId(id);
    try {
      await api('reservations/decide.php', { method: 'POST', body: { reservation_id: id, decision } });
      toast.success(decision === 'approve' ? 'Reservation approved' : 'Reservation declined');
      invalidateListings();
      load();
    } catch (e) {
      toast.error(decision === 'approve' ? 'Approve failed' : 'Decline failed');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-navy-900">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-xl font-extrabold text-navy-900 dark:text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500/10 text-brand-500">
            <Inbox size={18} />
          </span>
          Reservation requests
        </h2>
        {items.length > 0 && (
          <span className="rounded-full bg-brand-500 px-3 py-1 text-xs font-bold text-white">{items.length} pending</span>
        )}
      </div>
      {error && <p className="text-sm font-semibold text-red-600">{error}</p>}
      {items.length === 0 && (
        <p className="rounded-xl bg-slate-50 px-4 py-6 text-center text-sm font-medium text-slate-500 dark:bg-navy-800 dark:text-slate-400">
          No pending requests — you're all caught up.
        </p>
      )}
      <div className="space-y-3">
        {items.map((r) => (
          <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-700 dark:bg-navy-950/40">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-navy-900 dark:text-white">
                {r.student_name} <span className="font-medium text-slate-400">({r.student_email})</span>
              </p>
              <p className="mt-0.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                {r.listing_title} · {new Date(r.created_at.replace(' ', 'T')).toLocaleDateString()}
                {(r.move_in_date || r.duration_months) && (
                  <span className="text-brand-600 dark:text-brand-400">
                    {' '}· {r.move_in_date && `move-in ${new Date(r.move_in_date + 'T00:00:00').toLocaleDateString()}`}
                    {r.move_in_date && r.duration_months ? ', ' : ''}
                    {r.duration_months && `${r.duration_months}mo`}
                  </span>
                )}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => decide(r.id, 'approve')} disabled={busyId === r.id}
                className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-95 disabled:opacity-60">
                {busyId === r.id ? <Loader2 size={14} className="animate-spin" /> : <Check size={15} />} Approve
              </button>
              <button onClick={() => decide(r.id, 'decline')} disabled={busyId === r.id}
                className="flex items-center gap-1.5 rounded-lg border-2 border-red-200 bg-white px-4 py-2 text-sm font-bold text-red-600 transition hover:bg-red-50 active:scale-95 disabled:opacity-60 dark:border-red-500/40 dark:bg-navy-900 dark:text-red-400 dark:hover:bg-red-500/10">
                {busyId === r.id ? <Loader2 size={14} className="animate-spin" /> : <X size={15} />} Decline
              </button>
            </div>
          </div>
        ))}
      </div>
      {dialog}
    </section>
  );
}
