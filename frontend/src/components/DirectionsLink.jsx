import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Navigation, X, MapPin, ExternalLink } from 'lucide-react';

export function directionsUrl(lat, lng) {
  return `https://www.google.com/maps/dir/?api=1&destination=${Number(lat)},${Number(lng)}`;
}

const embedUrl = (lat, lng) =>
  `https://maps.google.com/maps?q=${Number(lat)},${Number(lng)}&z=16&output=embed`;

export default function DirectionsLink({ lat, lng, title, directions, className = '' }) {
  const [open, setOpen] = useState(false);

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
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-lagoon-950/50 p-4 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-lagoon-100 bg-cream shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-center justify-between border-b border-lagoon-100 px-5 py-4">
              <div>
                <p className="flex items-center gap-1.5 font-display text-lg font-bold text-lagoon-950">
                  <MapPin size={18} className="text-coral-500" /> Directions{title ? ` — ${title}` : ''}
                </p>
                {directions && <p className="mt-0.5 text-sm text-stone-500">{directions}</p>}
              </div>
              <button onClick={() => setOpen(false)} aria-label="Close"
                className="rounded-full p-2 text-stone-400 hover:bg-lagoon-50 hover:text-lagoon-800">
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
              <p className="text-xs text-stone-400">{Number(lat).toFixed(5)}, {Number(lng).toFixed(5)}</p>
              <a
                href={directionsUrl(lat, lng)}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 rounded-xl bg-coral-500 px-4 py-2 text-sm font-extrabold text-white shadow-md shadow-coral-500/30 transition hover:bg-coral-600"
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
