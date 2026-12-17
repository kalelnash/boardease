import { useState } from 'react';
import { photoUrl } from '../api';
import { BedDouble } from 'lucide-react';

export default function PhotoGallery({ photos }) {
  const [active, setActive] = useState(0);
  if (!photos?.length) {
    return (
      <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 rounded-2xl bg-lagoon-100 text-lagoon-400">
        <BedDouble size={56} strokeWidth={1.25} />
        <span className="text-sm font-medium">The owner hasn't added photos yet</span>
      </div>
    );
  }
  return (
    <div>
      <img
        src={photoUrl(photos[active].path)}
        alt={`Photo ${active + 1}`}
        className="aspect-[4/3] w-full rounded-2xl object-cover shadow-sm"
      />
      {photos.length > 1 && (
        <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
          {photos.map((p, i) => (
            <button key={p.id} onClick={() => setActive(i)} className="shrink-0">
              <img
                src={photoUrl(p.path)}
                alt={`Thumb ${i + 1}`}
                className={`h-16 w-20 rounded-lg object-cover transition ${i === active ? 'ring-2 ring-lagoon-600' : 'opacity-60 hover:opacity-100'}`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
