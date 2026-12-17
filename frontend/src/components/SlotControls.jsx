import { useState } from 'react';
import { api, invalidateListings } from '../api';
import { useConfirm } from './ConfirmDialog';
import { Loader2, UserPlus, UserMinus, Users } from 'lucide-react';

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

  const full = listing.occupied >= listing.total_slots;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="flex items-center gap-1.5 rounded-full bg-navy-50 px-3.5 py-1.5 text-xs font-bold text-navy-700 ring-1 ring-navy-100 dark:bg-navy-800 dark:text-navy-200 dark:ring-navy-700">
        <Users size={13} className="text-brand-500" />
        {listing.occupied}/{listing.total_slots} occupied
      </span>
      <button onClick={() => adjust('walkin')} disabled={busy || full}
        className="flex items-center gap-1.5 rounded-lg bg-navy-700 px-3.5 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-navy-800 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-navy-600 dark:hover:bg-navy-500">
        {busy ? <Loader2 size={14} className="animate-spin" /> : <UserPlus size={15} />} Walk-in
      </button>
      <button onClick={() => adjust('remove')} disabled={busy || listing.occupied <= 0}
        className="flex items-center gap-1.5 rounded-lg border-2 border-red-200 bg-red-50 px-3.5 py-2 text-sm font-bold text-red-600 transition hover:bg-red-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20">
        {busy ? <Loader2 size={14} className="animate-spin" /> : <UserMinus size={15} />} Remove
      </button>
      {error && <span className="text-xs font-semibold text-red-600">{error}</span>}
      {dialog}
    </div>
  );
}
