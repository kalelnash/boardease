import { Link } from 'react-router-dom';
import { BedDouble, UserRound } from 'lucide-react';
import { photoUrl } from '../api';
import DirectionsLink from './DirectionsLink';

const GENDER = { male: 'Male', female: 'Female', mixed: 'Mixed' };

export default function ListingCard({ listing }) {
  return (
    <div className="group h-full overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1.5 hover:shadow-xl dark:border-slate-700 dark:bg-navy-900">
      <Link to={`/listing/${listing.id}`} className="relative block aspect-[4/3] overflow-hidden bg-slate-200 dark:bg-slate-800">
        {listing.photo ? (
          <img src={photoUrl(listing.photo)} alt={listing.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
        ) : (
          <span className="flex h-full items-center justify-center text-sm text-slate-500">No photo yet</span>
        )}
        <span className="absolute bottom-3 left-3 rounded-lg bg-white px-3 py-1 text-lg font-extrabold text-brand-600 shadow">
          ₱{Number(listing.price).toLocaleString()}<span className="text-xs font-medium text-slate-500"> / month</span>
        </span>
      </Link>
      <div className="space-y-2 p-4">
        <Link to={`/listing/${listing.id}`} className="block truncate text-lg font-bold text-navy-900 dark:text-white">{listing.title}</Link>
        <p className="flex gap-4 text-sm text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1.5"><BedDouble size={16} />{listing.available} of {listing.total_slots} slots</span>
          <span className="flex items-center gap-1.5"><UserRound size={16} />{GENDER[listing.gender_policy]}</span>
        </p>
        <DirectionsLink lat={listing.lat} lng={listing.lng} title={listing.title} className="!px-2.5 !py-1 !text-xs" />
      </div>
    </div>
  );
}
