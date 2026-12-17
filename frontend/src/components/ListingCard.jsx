import { Link } from 'react-router-dom';
import { photoUrl } from '../api';
import DirectionsLink from './DirectionsLink';
import { BedDouble, UserRound } from 'lucide-react';

const GENDER_LABEL = { male: 'Male', female: 'Female', mixed: 'Mixed' };

export default function ListingCard({ listing, featured = false }) {
  const photo = listing.photo;
  return (
    <div className={`group flex h-full flex-col overflow-hidden rounded-3xl border border-lagoon-100 bg-cream shadow-md transition duration-300 hover:-translate-y-1 hover:border-lagoon-300 hover:shadow-xl ${featured ? 'sm:flex-row' : ''}`}>
      <Link to={`/listing/${listing.id}`} className={`relative block w-full bg-lagoon-100 ${featured ? 'sm:aspect-auto sm:h-full sm:min-h-64 sm:w-1/2' : 'aspect-[4/3]'}`}>
        {photo ? (
          <img src={photoUrl(photo)} alt={listing.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-lagoon-400">
            <BedDouble size={44} strokeWidth={1.25} />
            <span className="text-xs font-bold uppercase tracking-wider">No photo yet</span>
          </div>
        )}
        <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-extrabold text-lagoon-800 shadow-sm backdrop-blur">
          <UserRound size={12} /> {GENDER_LABEL[listing.gender_policy] ?? listing.gender_policy}
        </span>
      </Link>
      <div className={`flex flex-1 flex-col p-4 ${featured ? 'sm:justify-center sm:p-6' : ''}`}>
        <Link to={`/listing/${listing.id}`}>
          <h3 className={`font-display font-bold text-stone-900 transition hover:text-lagoon-700 ${featured ? 'text-2xl' : 'text-lg'}`}>{listing.title}</h3>
        </Link>
        <p className={`mt-1 font-extrabold text-lagoon-700 ${featured ? 'text-2xl' : 'text-xl'}`}>₱{Number(listing.price).toLocaleString()}<span className="text-xs font-bold text-stone-400">/mo</span></p>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-stone-500">
          <BedDouble size={15} className="text-lagoon-500" />
          {listing.available} of {listing.total_slots} slots left
        </p>
        <div className="mt-auto pt-3">
          <DirectionsLink lat={listing.lat} lng={listing.lng} title={listing.title} className="!px-2.5 !py-1 !text-xs" />
        </div>
      </div>
    </div>
  );
}
