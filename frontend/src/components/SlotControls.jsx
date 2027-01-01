import { useState } from 'react';
import { api, invalidateListings } from '../api';
import { useConfirm } from './ConfirmDialog';
import { Loader2, UserPlus, UserMinus } from './icons';

// Slot row under each owner listing card: occupancy indicator + walk-in/remove actions.
export default function SlotControls({ listing, onChanged }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { confirm, dialog } = useConfirm();

  const adjust = async (action) => {
    const msg = action === 'walkin'
      ? `Add a walk-in boarder to "${listing.title}"? (${listing.occupied + 1}/${listing.total_slots} occupied)`
      : `Remove a boarder from "${listing.title}"? This frees one slot.`;
    const ok = action === 'walkin'
      ? await confirm(msg, { tone: 'success' })
      : await confirm(msg);
    if (!ok) return;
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
  const empty = listing.occupied <= 0;
  const dots = Math.min(listing.total_slots, 12);

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
      <div className="flex items-center gap-2.5">
        <div className="flex items-center gap-1" aria-hidden="true">
          {Array.from({ length: dots }).map((_, i) => (
            <span key={i} className={`h-2 w-2 rounded-full transition-colors ${i < listing.occupied ? 'bg-brand-500' : 'bg-slate-200 dark:bg-slate-700'}`} />
          ))}
          {listing.total_slots > dots && (
            <span className="ml-0.5 text-[10px] font-bold text-slate-400">+{listing.total_slots - dots}</span>
          )}
        </div>
        <span className="text-sm font-bold text-navy-800 dark:text-slate-200">
          {listing.occupied} of {listing.total_slots} slots occupied
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button onClick={() => adjust('walkin')} disabled={busy || full}
          className="flex items-center gap-1.5 rounded-lg bg-navy-700 px-3.5 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-navy-800 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-navy-600 dark:hover:bg-navy-500">
          {busy ? <Loader2 size={14} className="animate-spin" /> : <UserPlus size={15} />} Add walk-in
        </button>
        <button onClick={() => adjust('remove')} disabled={busy || empty}
          className="flex items-center gap-1.5 rounded-lg border-2 border-red-200 bg-red-50 px-3.5 py-2 text-sm font-bold text-red-600 transition hover:bg-red-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20">
          {busy ? <Loader2 size={14} className="animate-spin" /> : <UserMinus size={15} />} Remove tenant
        </button>
      </div>
      {error && <span className="text-xs font-semibold text-red-600">{error}</span>}
      {dialog}
    </div>
  );
}
