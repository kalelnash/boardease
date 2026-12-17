import { useState } from 'react';
import { photoUrl } from '../api';

export default function PhotoGallery({ photos }) {
  const [active, setActive] = useState(0);
  if (!photos?.length) {
    return <div className="flex aspect-[4/3] w-full items-center justify-center rounded-xl bg-slate-200 text-5xl">🏠</div>;
  }
  return (
    <div>
      <img
        src={photoUrl(photos[active].path)}
        alt={`Photo ${active + 1}`}
        className="aspect-[4/3] w-full rounded-xl object-cover"
      />
      {photos.length > 1 && (
        <div className="mt-2 flex gap-2 overflow-x-auto">
          {photos.map((p, i) => (
            <button key={p.id} onClick={() => setActive(i)} className="shrink-0">
              <img
                src={photoUrl(p.path)}
                alt={`Thumb ${i + 1}`}
                className={`h-16 w-20 rounded-md object-cover ${i === active ? 'ring-2 ring-emerald-600' : 'opacity-70'}`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
