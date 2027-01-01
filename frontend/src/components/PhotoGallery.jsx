import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { photoUrl } from '../api';
import { sharedModalStack as modalStack } from '../lib/modalStack';
import { BedDouble, ChevronLeft, ChevronRight, Images, X } from './icons';

const mainHeight = (compact) =>
  compact ? 'h-[180px] sm:h-[240px]' : 'h-[240px] sm:h-[300px] lg:h-[360px]';

export default function PhotoGallery({ photos, compact = false, mosaic = false }) {
  const [active, setActive] = useState(0);
  const [viewer, setViewer] = useState(false);
  const seqRef = useRef(null);

  // Lightbox: scroll lock + Escape/arrows, coordinated with other modals
  useEffect(() => {
    if (!viewer) return undefined;
    const seq = modalStack.push();
    seqRef.current = seq;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (!modalStack.isTop(seq)) return;
      if (e.key === 'Escape') setViewer(false);
      if (e.key === 'ArrowLeft') setActive((i) => (i - 1 + photos.length) % photos.length);
      if (e.key === 'ArrowRight') setActive((i) => (i + 1) % photos.length);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      modalStack.remove(seq);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [viewer, photos.length]);

  if (!photos?.length) {
    return (
      <div className={`flex w-full flex-col items-center justify-center gap-3 rounded-2xl bg-lagoon-100 text-lagoon-400 ${mainHeight(compact)}`}>
        <BedDouble size={compact ? 36 : 56} strokeWidth={1.25} />
        <span className="text-sm font-medium">The owner hasn't added photos yet</span>
      </div>
    );
  }

  const step = (d) => setActive((i) => (i + d + photos.length) % photos.length);
  const openAt = (i) => { setActive(i); setViewer(true); };

  const tile = (i, cls = '') => (
    <button
      key={photos[i].id}
      type="button"
      onClick={() => openAt(i)}
      aria-label={`View photo ${i + 1}`}
      className={`group relative block overflow-hidden rounded-xl ${cls}`}
    >
      <img
        src={photoUrl(photos[i].path)}
        alt={`Photo ${i + 1}`}
        loading={i === 0 ? 'eager' : 'lazy'}
        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
      />
      {i === 2 && photos.length > 3 && (
        <span className="absolute inset-0 flex items-center justify-center bg-navy-950/55 text-lg font-extrabold text-white backdrop-blur-[2px]">
          +{photos.length - 3}
        </span>
      )}
    </button>
  );

  const mosaicGrid = (
    <div className="relative">
      {photos.length === 1 ? (
        <div className="h-[320px] sm:h-[400px] lg:h-[440px]">{tile(0, 'h-full w-full rounded-2xl')}</div>
      ) : (
        <div className="grid h-[320px] grid-cols-3 gap-3 sm:h-[400px] lg:h-[440px]">
          {tile(0, 'col-span-2 row-span-2 h-full w-full')}
          {photos.length === 2 ? (
            <div className="row-span-2">{tile(1, 'h-full w-full')}</div>
          ) : (
            <>
              {tile(1, 'h-full w-full')}
              {tile(2, 'h-full w-full')}
            </>
          )}
        </div>
      )}
      <button
        type="button"
        onClick={() => openAt(0)}
        className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-navy-950/75 px-3.5 py-1.5 text-xs font-bold text-white shadow-lg backdrop-blur transition hover:bg-navy-950"
      >
        <Images size={14} /> View all photos{photos.length > 1 ? ` (${photos.length})` : ''}
      </button>
    </div>
  );

  return (
    <div>
      {mosaic ? mosaicGrid : (
      <>
      <button
        type="button"
        onClick={() => setViewer(true)}
        aria-label="View photo full screen"
        className={`group relative block w-full cursor-zoom-in overflow-hidden rounded-2xl shadow-sm ${mainHeight(compact)}`}
      >
        <img
          src={photoUrl(photos[active].path)}
          alt={`Photo ${active + 1}`}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
        {photos.length > 1 && (
          <span className="absolute bottom-3 right-3 rounded-full bg-navy-950/70 px-3 py-1 text-xs font-bold text-white backdrop-blur">
            {active + 1} / {photos.length}
          </span>
        )}
      </button>
      {photos.length > 1 && (
        <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
          {photos.map((p, i) => (
            <button key={p.id} onClick={() => setActive(i)} className="shrink-0">
              <img
                src={photoUrl(p.path)}
                alt={`Thumb ${i + 1}`}
                className={`${compact ? 'h-11 w-14' : 'h-14 w-[4.25rem]'} rounded-lg object-cover transition ${i === active ? 'ring-2 ring-lagoon-600' : 'opacity-60 hover:opacity-100'}`}
              />
            </button>
          ))}
        </div>
      )}
      </>
      )}
      {viewer && createPortal(
        <div
          className="fade-in fixed inset-0 z-[9999] flex items-center justify-center bg-navy-950/90 p-4 backdrop-blur-sm"
          onClick={() => setViewer(false)}
          role="presentation"
        >
          <button
            onClick={() => setViewer(false)}
            aria-label="Close photo viewer"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
          >
            <X size={20} />
          </button>
          {photos.length > 1 && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); step(-1); }}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:left-6"
              >
                <ChevronLeft size={22} />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); step(1); }}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:right-6"
              >
                <ChevronRight size={22} />
              </button>
            </>
          )}
          <img
            src={photoUrl(photos[active].path)}
            alt={`Photo ${active + 1}`}
            onClick={(e) => e.stopPropagation()}
            className="dialog-in max-h-[85vh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
          />
          {photos.length > 1 && (
            <span className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white backdrop-blur">
              {active + 1} / {photos.length}
            </span>
          )}
        </div>,
        document.body
      )}
    </div>
  );
}
