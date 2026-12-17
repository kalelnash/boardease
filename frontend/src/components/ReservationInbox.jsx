import { useEffect, useState } from 'react';
import { api, invalidateListings } from '../api';
import { useConfirm } from './ConfirmDialog';
import { Loader2, Inbox } from 'lucide-react';

const STATUS_STYLE = {
  pending: 'bg-coral-100 text-coral-800',
  approved: 'bg-lagoon-100 text-lagoon-800',
  declined: 'bg-red-100 text-red-700',
  cancelled: 'bg-stone-100 text-stone-500',
};

export default function ReservationInbox() {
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

  const decide = async (id, decision) => {
    const msg = decision === 'approve'
      ? 'Approve this reservation? A slot will be marked as occupied.'
      : 'Decline this reservation? The student will be notified by status change.';
    if (!(await confirm(msg))) return;
    setBusyId(id);
    try {
      await api('reservations/decide.php', { method: 'POST', body: { reservation_id: id, decision } });
      invalidateListings();
      load();
    } catch (e) {
      alert(e.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
      <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold text-lagoon-950">
        <Inbox size={18} className="text-lagoon-600" /> Pending reservation requests
      </h2>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {items.length === 0 && <p className="text-sm text-stone-400">No pending requests — you're all caught up.</p>}
      <div className="space-y-2">
        {items.map((r) => (
          <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-100 bg-stone-50/50 p-3">
            <div>
              <p className="text-sm font-medium text-stone-700">{r.student_name} <span className="text-stone-400">({r.student_email})</span></p>
              <p className="text-xs text-stone-500">{r.listing_title} · {new Date(r.created_at.replace(' ', 'T')).toLocaleDateString()}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[r.status] ?? 'bg-stone-100 text-stone-500'}`}>{r.status}</span>
              <button onClick={() => decide(r.id, 'approve')} disabled={busyId === r.id}
                className="flex items-center gap-1 rounded-lg bg-lagoon-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-lagoon-800 disabled:opacity-60">
                {busyId === r.id && <Loader2 size={12} className="animate-spin" />} Approve
              </button>
              <button onClick={() => decide(r.id, 'decline')} disabled={busyId === r.id}
                className="flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-60">
                {busyId === r.id && <Loader2 size={12} className="animate-spin" />} Decline
              </button>
            </div>
          </div>
        ))}
      </div>
      {dialog}
    </div>
  );
}
