import { useState } from 'react';
import { api, invalidateListings } from '../api';

export default function SlotControls({ listing, onChanged }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const adjust = async (action) => {
    setBusy(true);
    setError('');
    try {
      await api('listings/slots.php', { method: 'POST', body: { id: listing.id, action } });
      invalidateListings();
      onChanged?.();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-slate-600">
        {listing.occupied}/{listing.total_slots} occupied
      </span>
      <button onClick={() => adjust('walkin')} disabled={busy || listing.occupied >= listing.total_slots}
        className="rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100 disabled:opacity-40">
        + Walk-in
      </button>
      <button onClick={() => adjust('remove')} disabled={busy || listing.occupied <= 0}
        className="rounded-md bg-red-50 px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-100 disabled:opacity-40">
        − Remove
      </button>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  );
}
