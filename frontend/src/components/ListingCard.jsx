import { Link } from 'react-router-dom';
import { photoUrl } from '../api';
import { BedDouble, UserRound } from 'lucide-react';

const GENDER_LABEL = { male: 'Male', female: 'Female', mixed: 'Mixed' };

export default function ListingCard({ listing }) {
  const photo = listing.photo;
  return (
    <Link
      to={`/listing/${listing.id}`}
      className="group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="relative aspect-[4/3] w-full bg-pine-100">
        {photo ? (
          <img src={photoUrl(photo)} alt={listing.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-pine-400">
            <BedDouble size={44} strokeWidth={1.25} />
            <span className="text-xs font-medium">No photo yet</span>
          </div>
        )}
        <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-pine-800 backdrop-blur">
          <UserRound size={12} /> {GENDER_LABEL[listing.gender_policy] ?? listing.gender_policy}
        </span>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-stone-800 transition group-hover:text-pine-700">{listing.title}</h3>
        </div>
        <p className="mt-1 text-xl font-bold text-pine-700">₱{Number(listing.price).toLocaleString()}<span className="text-xs font-medium text-stone-400">/mo</span></p>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-stone-500">
          <BedDouble size={14} className="text-pine-500" />
          {listing.available} of {listing.total_slots} slots left
        </p>
      </div>
    </Link>
  );
}
