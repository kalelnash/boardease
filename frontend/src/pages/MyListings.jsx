import { useEffect, useRef, useState } from 'react';
import { api, photoUrl, invalidateListings } from '../api';
import ListingModal from '../components/ListingModal';
import OwnerListingModal from '../components/OwnerListingModal';
import SlotControls from '../components/SlotControls';
import ReservationInbox from '../components/ReservationInbox';
import { Plus, Pencil, Eye, Store, DotsThree, Trash2, BadgeCheck } from '../components/icons';
import { useConfirm } from '../components/ConfirmDialog';
import { toast } from '../lib/toast';

const STATUS_STYLE = {
  pending: 'bg-brand-50 text-brand-700 ring-1 ring-brand-200 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-500/30',
  verified: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30',
  rejected: 'bg-red-50 text-red-700 ring-1 ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-500/30',
};

const ROOM_TYPE = { solo: 'Solo room', shared: 'Shared room' };

function RowMenu({ onDelete }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="More options"
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-slate-300 hover:text-navy-900 dark:border-slate-600 dark:text-slate-300 dark:hover:border-slate-500 dark:hover:text-white"
      >
        <DotsThree size={18} weight="bold" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-30 mt-1.5 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl dark:border-slate-700 dark:bg-navy-900">
          <button
            role="menuitem"
            onClick={() => { setOpen(false); onDelete(); }}
            className="flex w-full items-center gap-2 px-3.5 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
          >
            <Trash2 size={15} /> Delete listing
          </button>
        </div>
      )}
    </div>
  );
}

export default function MyListings() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null); // { mode: 'view'|'edit'|'create', id }
  const [pendingCount, setPendingCount] = useState(0);
  const { confirm, dialog } = useConfirm();

  const load = () => {
    api('listings/mine.php')
      .then(setListings)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const removeListing = async (l) => {
    if (!(await confirm(`Delete "${l.title}"? This permanently removes the listing and its photos. It can't be undone.`))) return;
    try {
      await api('listings/delete.php', { method: 'POST', body: { id: l.id } });
      toast.success('Listing deleted');
      invalidateListings();
      load();
    } catch (e) {
      toast.error(e.message || 'Delete failed');
    }
  };

  const modalListing = modal && modal.mode !== 'create'
    ? listings.find((l) => l.id === modal.id)
    : null;

  const inbox = <ReservationInbox onCount={setPendingCount} />;

  return (
    <div className="mx-auto w-full max-w-[1400px] px-5 pb-16 lg:px-[60px]">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-500">Owner dashboard</p>
          <h1 className="mt-1 text-4xl font-extrabold tracking-tight text-navy-900 dark:text-white">
            My <span className="text-brand-500">listings</span>
          </h1>
          <p className="mt-1.5 text-sm font-medium text-slate-500 dark:text-slate-400">
            Manage rooms, slots, photos and reservation requests.
          </p>
        </div>
        <button onClick={() => setModal({ mode: 'create' })}
          className="flex items-center gap-2 rounded-xl bg-brand-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-600 active:scale-95">
          <Plus size={17} /> New listing
        </button>
      </div>

      {/* Listings + inbox in one flex column — inbox visually floats above when
          requests are pending, but stays mounted in the same DOM spot so it
          never unmounts/refetches/flashes. */}
      <div className="flex flex-col">
      {/* Listing cards */}
      <div className="order-1 space-y-5">
        {loading && <p className="py-12 text-center text-slate-500">Loading your listings…</p>}
        {!loading && error && <p className="py-12 text-center font-semibold text-red-600">{error}</p>}
        {!loading && !error && listings.length === 0 && (
          <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-10 text-center dark:border-slate-700 dark:bg-navy-900">
            <Store size={40} className="mx-auto mb-3 text-slate-300 dark:text-slate-600" />
            <p className="text-lg font-bold text-navy-900 dark:text-white">No listings yet</p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Create your first boarding house — it goes live after admin review.</p>
          </div>
        )}
        {!loading && !error && listings.map((l) => (
          <div key={l.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-lg dark:border-slate-700 dark:bg-navy-900">
            {/* Row 1: identity + actions */}
            <div className="flex flex-wrap items-center gap-4 p-5">
              {l.photos?.[0] ? (
                <img src={photoUrl(l.photos[0].path)} alt="" className="h-16 w-24 shrink-0 rounded-xl object-cover sm:h-20 sm:w-28" />
              ) : (
                <div className="flex h-16 w-24 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-300 dark:bg-navy-800 sm:h-20 sm:w-28">
                  <Store size={26} />
                </div>
              )}
              <div className="min-w-0 flex-1 basis-48">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-lg font-extrabold text-navy-900 dark:text-white">{l.title}</p>
                  {l.status === 'verified' ? (
                    <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30">
                      <BadgeCheck size={12} /> Verified
                    </span>
                  ) : (
                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold capitalize ${STATUS_STYLE[l.status] ?? 'bg-slate-100 text-slate-500 dark:bg-slate-800'}`}>{l.status}</span>
                  )}
                </div>
                <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
                  <span className="font-extrabold text-brand-600">₱{Number(l.price).toLocaleString()}</span>/mo
                  {l.room_type && ` · ${ROOM_TYPE[l.room_type] ?? l.room_type}`}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button onClick={() => setModal({ mode: 'edit', id: l.id })}
                  className="flex items-center gap-1.5 rounded-lg bg-navy-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-navy-800 dark:bg-navy-600 dark:hover:bg-navy-500">
                  <Pencil size={14} /> Edit
                </button>
                <button onClick={() => setModal({ mode: 'view', id: l.id })}
                  className="flex items-center gap-1.5 rounded-lg border-2 border-brand-500 px-4 py-2 text-sm font-bold text-brand-600 transition hover:bg-brand-50 dark:hover:bg-brand-500/10">
                  <Eye size={14} /> View
                </button>
                <RowMenu onDelete={() => removeListing(l)} />
              </div>
            </div>
            {/* Row 2: slots */}
            <div className="border-t border-slate-100 px-5 py-3.5 dark:border-slate-800">
              <SlotControls listing={l} onChanged={load} />
            </div>
          </div>
        ))}
      </div>

      {/* Inbox: visually below listings when nothing is pending */}
      <div className={pendingCount > 0 ? 'order-first mb-8' : 'order-last mt-10'}>{inbox}</div>
      </div>

      {/* Modals */}
      {modal?.mode === 'view' && (
        <ListingModal listingId={modal.id} onClose={() => setModal(null)} />
      )}
      {(modal?.mode === 'edit' || modal?.mode === 'create') && (
        <OwnerListingModal
          listing={modalListing}
          onClose={() => setModal(null)}
          onSaved={() => { invalidateListings(); load(); }}
          onPhotosChanged={load}
        />
      )}
      {dialog}
    </div>
  );
}
