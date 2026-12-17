import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

const STATUS_STYLE = {
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-emerald-100 text-emerald-700',
  declined: 'bg-red-100 text-red-700',
  cancelled: 'bg-slate-100 text-slate-500',
};

export default function MyReservations() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    api('reservations/mine.php').then(setItems).catch((e) => setError(e.message)).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const cancel = async (id) => {
    if (!window.confirm('Cancel this reservation?')) return;
    try {
      await api('reservations/cancel.php', { method: 'POST', body: { reservation_id: id } });
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <div className="py-6">
      <h1 className="mb-4 text-2xl font-bold text-slate-800">My reservations</h1>
      {loading && <p className="text-slate-500">Loading…</p>}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && items.length === 0 && (
        <p className="text-slate-500">No reservations yet. <Link to="/" className="text-emerald-700 underline">Browse listings</Link>.</p>
      )}
      <div className="space-y-3">
        {items.map((r) => (
          <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <div>
              <Link to={`/listing/${r.listing_id}`} className="font-semibold text-emerald-700 hover:underline">
                {r.title}
              </Link>
              <p className="text-sm text-slate-500">
                ₱{Number(r.price).toLocaleString()}/mo · requested {new Date(r.created_at.replace(' ', 'T')).toLocaleDateString()}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className={`rounded-full px-3 py-1 text-sm font-medium ${STATUS_STYLE[r.status]}`}>{r.status}</span>
              {(r.status === 'pending' || r.status === 'approved') && (
                <button onClick={() => cancel(r.id)}
                  className="rounded-md bg-red-50 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-100">
                  Cancel
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
