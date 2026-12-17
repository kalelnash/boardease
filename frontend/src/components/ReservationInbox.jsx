import { useEffect, useState } from 'react';
import { api, invalidateListings } from '../api';

const STATUS_STYLE = {
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-emerald-100 text-emerald-700',
  declined: 'bg-red-100 text-red-700',
  cancelled: 'bg-slate-100 text-slate-500',
};

export default function ReservationInbox() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  const load = () => {
    api('reservations/inbox.php?status=pending')
      .then(setItems)
      .catch((e) => setError(e.message));
  };
  useEffect(load, []);

  const decide = async (id, decision) => {
    try {
      await api('reservations/decide.php', { method: 'POST', body: { reservation_id: id, decision } });
      invalidateListings();
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <h2 className="mb-3 font-semibold text-slate-800">Pending reservation requests</h2>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {items.length === 0 && <p className="text-sm text-slate-400">No pending requests.</p>}
      <div className="space-y-2">
        {items.map((r) => (
          <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 p-3">
            <div>
              <p className="text-sm font-medium text-slate-700">{r.student_name} <span className="text-slate-400">({r.student_email})</span></p>
              <p className="text-xs text-slate-500">{r.listing_title} · {new Date(r.created_at.replace(' ', 'T')).toLocaleDateString()}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[r.status]}`}>{r.status}</span>
              <button onClick={() => decide(r.id, 'approve')}
                className="rounded-md bg-emerald-600 px-3 py-1 text-xs font-medium text-white hover:bg-emerald-700">
                Approve
              </button>
              <button onClick={() => decide(r.id, 'decline')}
                className="rounded-md bg-red-50 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-100">
                Decline
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
