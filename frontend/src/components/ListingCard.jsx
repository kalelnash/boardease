import { Link } from 'react-router-dom';
import { BedDouble, UserRound, MapPin, Clock, Heart, Phone } from 'lucide-react';
import { photoUrl } from '../api';
import DirectionsLink from './DirectionsLink';
import { useFavorites, timeAgo } from '../lib/favorites';

const GENDER = { male: 'Male only', female: 'Female only', mixed: 'Mixed' };

export default function ListingCard({ listing }) {
  const { isFavorite, toggle } = useFavorites();
  const fav = isFavorite(listing.id);
  const total = Number(listing.total_slots) || 0;

  return (
    <div className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1.5 hover:shadow-xl dark:border-slate-700 dark:bg-navy-900">
      <Link to={`/listing/${listing.id}`} className="relative block aspect-[4/3] shrink-0 overflow-hidden bg-slate-200 dark:bg-slate-800">
        {listing.photo ? (
          <img src={photoUrl(listing.photo)} alt={listing.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <span className="flex h-full items-center justify-center text-sm text-slate-500">No photo yet</span>
        )}
        <span className="absolute left-3 top-3 rounded-lg bg-navy-950/80 px-3 py-1.5 text-sm font-extrabold text-white backdrop-blur">
          ₱{Number(listing.price).toLocaleString()}<span className="text-xs font-medium text-slate-300">/mo</span>
        </span>
        <button
          type="button"
          aria-label={fav ? 'Remove from favorites' : 'Save to favorites'}
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(listing.id); }}
          className={`absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full shadow-md backdrop-blur transition active:scale-90 ${
            fav ? 'bg-brand-500 text-white' : 'bg-white/90 text-navy-800 hover:bg-white dark:bg-navy-900/90 dark:text-white'
          }`}
        >
          <Heart size={18} fill={fav ? 'currentColor' : 'none'} />
        </button>
      </Link>

      <div className="flex flex-1 flex-col gap-2.5 p-5">
        <div className="flex items-start justify-between gap-3">
          <Link to={`/listing/${listing.id}`} className="line-clamp-1 text-lg font-extrabold text-navy-900 hover:text-brand-600 dark:text-white">
            {listing.title}
          </Link>
          <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {GENDER[listing.gender_policy] ?? listing.gender_policy}
          </span>
        </div>
        {listing.description && (
          <p className="line-clamp-2 text-sm text-slate-500 dark:text-slate-400">{listing.description}</p>
        )}
        <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 dark:text-slate-400">
          <MapPin size={15} className="shrink-0 text-brand-500" /> {listing.address || 'Tupi, South Cotabato'}
        </p>
        {listing.owner_name && (
          <p className="flex items-center gap-2 text-sm font-semibold text-navy-800 dark:text-slate-200">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-navy-800 text-xs font-extrabold text-white dark:bg-brand-500">
              {listing.owner_name.charAt(0).toUpperCase()}
            </span>
            {listing.owner_name}
            {listing.contact_number && (
              <a href={`tel:${listing.contact_number}`} onClick={(e) => e.stopPropagation()}
                className="ml-auto flex items-center gap-1 text-xs font-bold text-brand-600 hover:underline dark:text-brand-400">
                <Phone size={12} /> Call
              </a>
            )}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold text-slate-600 dark:text-slate-300">
          <span className="flex items-center gap-1.5">
            <BedDouble size={15} className="text-brand-500" />
            {listing.available} of {total} slots left
          </span>
          <span className="flex items-center gap-1.5">
            <UserRound size={15} className="text-brand-500" /> {GENDER[listing.gender_policy]?.replace(' only', '') ?? listing.gender_policy}
          </span>
        </div>
        <p className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
          <Clock size={13} /> Updated {timeAgo(listing.updated_at)}
        </p>
        <div className="mt-auto border-t border-slate-100 pt-3 dark:border-slate-800">
          <DirectionsLink lat={listing.lat} lng={listing.lng} title={listing.title} className="w-full justify-center !rounded-xl !py-2.5" />
        </div>
      </div>
    </div>
  );
}
