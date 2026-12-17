import { Link } from 'react-router-dom';
import { photoUrl } from '../api';

const GENDER_LABEL = { male: 'Male', female: 'Female', mixed: 'Mixed' };

export default function ListingCard({ listing }) {
  const photo = listing.photo;
  return (
    <Link
      to={`/listing/${listing.id}`}
      className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
    >
      <div className="aspect-[4/3] w-full bg-slate-200">
        {photo ? (
          <img src={photoUrl(photo)} alt={listing.title} className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <div className="flex h-full items-center justify-center text-4xl text-slate-400">🏠</div>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-slate-800 group-hover:text-emerald-700">{listing.title}</h3>
          <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
            {GENDER_LABEL[listing.gender_policy] ?? listing.gender_policy}
          </span>
        </div>
        <p className="mt-1 text-lg font-bold text-emerald-700">₱{Number(listing.price).toLocaleString()}</p>
        <p className="mt-1 text-sm text-slate-500">
          {listing.available} of {listing.total_slots} slots available
        </p>
      </div>
    </Link>
  );
}
