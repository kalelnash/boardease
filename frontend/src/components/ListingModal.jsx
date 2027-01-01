import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { X, ExternalLink, Loader2, MapPin } from './icons';
import { api, getListings } from '../api';
import { sharedModalStack as modalStack } from '../lib/modalStack';
import ListingDetailsView from './ListingDetailsView';

// Quick-view modal for a listing. Fetches full details via show.php,
// reuses ListingDetailsView. Semantic ranking stays off here so opening
// the modal never triggers the ~28MB sentence-encoder download.
export default function ListingModal({ listingId, onClose }) {
  const [listing, setListing] = useState(null);
  const [all, setAll] = useState([]);
  const [error, setError] = useState('');
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const seqRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    setListing(null);
    setError('');
    api(`listings/show.php?id=${listingId}`)
      .then((d) => { if (!cancelled) setListing(d); })
      .catch((e) => { if (!cancelled) setError(e.status === 404 ? 'Listing not found.' : e.message); });
    getListings().then((d) => { if (!cancelled) setAll(d); }).catch(() => {});
    return () => { cancelled = true; };
  }, [listingId]);

  // Scroll lock + Escape + focus management
  useEffect(() => {
    const seq = modalStack.push();
    seqRef.current = seq;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape' && modalStack.isTop(seq)) onClose(); };
    window.addEventListener('keydown', onKey);
    return () => {
      modalStack.remove(seq);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return createPortal(
    <div
      className="fade-in fixed inset-0 z-[9998] flex items-center justify-center bg-navy-950/60 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
      role="presentation"
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={listing ? `Listing: ${listing.title}` : 'Listing details'}
        className="dialog-in flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-navy-950"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
              <MapPin size={19} />
            </span>
            <p className="truncate text-sm font-bold text-navy-900 dark:text-white">
              {listing ? listing.title : 'Listing details'}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {listing && (
              <Link
                to={`/listing/${listing.id}`}
                onClick={onClose}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-navy-700 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <ExternalLink size={13} /> Full page
              </Link>
            )}
            <button
              ref={closeRef}
              onClick={onClose}
              aria-label="Close dialog"
              className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-navy-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <X size={20} />
            </button>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6">
          {error && <p className="py-12 text-center font-semibold text-red-600">{error}</p>}
          {!error && !listing && (
            <p className="flex items-center justify-center gap-2 py-16 text-slate-500">
              <Loader2 size={18} className="animate-spin" /> Loading listing…
            </p>
          )}
          {listing && <ListingDetailsView listing={listing} all={all} semanticEnabled={false} bare compact />}
        </div>
      </div>
    </div>,
    document.body
  );
}
