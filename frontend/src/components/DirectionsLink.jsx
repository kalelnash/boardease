import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Navigation, X, MapPin, ExternalLink } from './icons';

export function directionsUrl(lat, lng) {
  return `https://www.google.com/maps/dir/?api=1&destination=${Number(lat)},${Number(lng)}`;
}

const embedUrl = (lat, lng) =>
  `https://maps.google.com/maps?q=${Number(lat)},${Number(lng)}&z=16&output=embed`;

export default function DirectionsLink({ lat, lng, title, directions, className = '' }) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOpen(true); }}
        className={`inline-flex items-center gap-1.5 rounded-lg border border-lagoon-200 bg-lagoon-50 px-3 py-1.5 text-sm font-bold text-lagoon-800 transition hover:bg-lagoon-100 ${className}`}
      >
        <Navigation size={15} /> Get directions
      </button>
      {open && createPortal(
        <div
          className="fade-in fixed inset-0 z-[9999] flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="dialog-in flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-navy-900"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-700">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
                  <MapPin size={20} />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-display text-lg font-bold text-navy-900 dark:text-white">
                    Directions{title ? ` — ${title}` : ''}
                  </p>
                  {directions && <p className="mt-0.5 truncate text-sm text-slate-500 dark:text-slate-300">{directions}</p>}
                </div>
              </div>
              <button ref={closeRef} onClick={() => setOpen(false)} aria-label="Close"
                className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-navy-900 dark:hover:bg-slate-800 dark:hover:text-white">
                <X size={20} />
              </button>
            </div>
            <iframe
              title="Map directions"
              src={embedUrl(lat, lng)}
              className="h-72 w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <div className="flex items-center justify-between gap-3 px-5 py-4">
              <p className="text-xs text-slate-400">{Number(lat).toFixed(5)}, {Number(lng).toFixed(5)}</p>
              <a
                href={directionsUrl(lat, lng)}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 rounded-xl bg-brand-500 px-4 py-2 text-sm font-extrabold text-white shadow-md shadow-brand-500/30 transition hover:bg-brand-600"
              >
                <ExternalLink size={15} /> Open in Google Maps
              </a>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
