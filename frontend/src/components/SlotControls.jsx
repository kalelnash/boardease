import { useState } from 'react';
import { api, invalidateListings } from '../api';
import { useConfirm } from './ConfirmDialog';
import { Loader2, UserPlus, UserMinus } from 'lucide-react';

export default function SlotControls({ listing, onChanged }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { confirm, dialog } = useConfirm();

  const adjust = async (action) => {
    const msg = action === 'walkin'
      ? `Add a walk-in boarder to "${listing.title}"? (${listing.occupied + 1}/${listing.total_slots} occupied)`
      : `Remove a boarder from "${listing.title}"? This frees one slot.`;
    if (!(await confirm(msg))) return;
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
    <div className="flex flex-wrap items-center gap-2">
      <span className="rounded-full bg-lagoon-50 px-2.5 py-1 text-xs font-bold text-lagoon-800">
        {listing.occupied}/{listing.total_slots} occupied
      </span>
      <button onClick={() => adjust('walkin')} disabled={busy || listing.occupied >= listing.total_slots}
        className="flex items-center gap-1 rounded-lg bg-lagoon-50 px-2.5 py-1.5 text-xs font-bold text-lagoon-700 hover:bg-lagoon-100 disabled:opacity-40">
        {busy ? <Loader2 size={12} className="animate-spin" /> : <UserPlus size={13} />} Walk-in
      </button>
      <button onClick={() => adjust('remove')} disabled={busy || listing.occupied <= 0}
        className="flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100 disabled:opacity-40">
        {busy ? <Loader2 size={12} className="animate-spin" /> : <UserMinus size={13} />} Remove
      </button>
      {error && <span className="text-xs font-semibold text-red-600">{error}</span>}
      {dialog}
    </div>
  );
}
