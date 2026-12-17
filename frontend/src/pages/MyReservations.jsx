import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useConfirm } from '../components/ConfirmDialog';
import { Loader2, CalendarX, ArrowRight } from 'lucide-react';

const STATUS_STYLE = {
  pending: 'bg-coral-100 text-coral-800',
  approved: 'bg-lagoon-100 text-lagoon-800',
  declined: 'bg-red-100 text-red-700',
  cancelled: 'bg-stone-100 text-stone-500',
};

export default function MyReservations() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const { confirm, dialog } = useConfirm();

  const load = () => {
    api('reservations/mine.php').then(setItems).catch((e) => setError(e.message)).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const cancel = async (id) => {
    if (!(await confirm('Cancel this reservation? The slot will be released if it was approved.'))) return;
    setBusyId(id);
    try {
      await api('reservations/cancel.php', { method: 'POST', body: { reservation_id: id } });
      load();
    } catch (e) {
      alert(e.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="py-6">
      <h1 className="font-display mb-1 text-3xl font-semibold text-lagoon-950">My reservations</h1>
      <p className="mb-5 text-sm text-stone-500">Track your room requests and cancellations.</p>
      {loading && <p className="text-stone-500">Loading…</p>}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && items.length === 0 && (
        <div className="py-14 text-center">
          <CalendarX size={40} className="mx-auto mb-3 text-stone-300" />
          <p className="font-medium text-stone-600">No reservations yet.</p>
          <Link to="/" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-lagoon-700 underline">
            Browse listings <ArrowRight size={14} />
          </Link>
        </div>
      )}
      <div className="space-y-3">
        {items.map((r) => (
          <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
            <div>
              <Link to={`/listing/${r.listing_id}`} className="font-semibold text-lagoon-700 hover:underline">
                {r.title}
              </Link>
              <p className="text-sm text-stone-500">
                ₱{Number(r.price).toLocaleString()}/mo · requested {new Date(r.created_at.replace(' ', 'T')).toLocaleDateString()}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className={`rounded-full px-3 py-1 text-sm font-medium ${STATUS_STYLE[r.status] ?? 'bg-stone-100 text-stone-500'}`}>{r.status}</span>
              {(r.status === 'pending' || r.status === 'approved') && (
                <button onClick={() => cancel(r.id)} disabled={busyId === r.id}
                  className="flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-100 disabled:opacity-60">
                  {busyId === r.id && <Loader2 size={14} className="animate-spin" />} Cancel
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      {dialog}
    </div>
  );
}
