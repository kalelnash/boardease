import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BedDouble, UserRound, MapPin, Clock, Heart, Phone, Eye, ChevronLeft, ChevronRight, ThumbsUp, Mail, Mars, Venus, VenusAndMars } from './icons';
import { photoUrl } from '../api';
import DirectionsLink from './DirectionsLink';
import ListingModal from './ListingModal';
import { useFavorites, timeAgo } from '../lib/favorites';
import { useAuth } from '../auth';
import { promptLogin } from '../lib/authPrompt';

const GENDER = { male: 'Male only', female: 'Female only', mixed: 'Mixed' };
const GENDER_ICON = { male: Mars, female: Venus, mixed: VenusAndMars };

function ContactIcon({ href, label, onClick, children, hoverClass = 'hover:bg-brand-500' }) {
  const cls = `relative flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:scale-110 hover:text-white ${hoverClass} dark:border-slate-600 dark:bg-navy-800 dark:text-slate-300`;
  if (onClick) {
    return <button type="button" aria-label={label} onClick={onClick} className={cls}>{children}</button>;
  }
  return (
    <a href={href} target={href?.startsWith('http') ? '_blank' : undefined} rel="noreferrer" aria-label={label}
      onClick={(e) => e.stopPropagation()} className={cls}>{children}</a>
  );
}

export default function ListingCard({ listing, previewOnly = false }) {
  const { isFavorite, toggle } = useFavorites();
  const { user } = useAuth();
  const [quickView, setQuickView] = useState(false);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [showPhone, setShowPhone] = useState(false);
  const fav = isFavorite(listing.id);
  const total = Number(listing.total_slots) || 0;

  const rawPhotos = Array.isArray(listing.photos) && listing.photos.length
    ? listing.photos
    : listing.photo ? [listing.photo] : [];
  const photos = rawPhotos.map((p) => (typeof p === 'string' ? p : p?.path)).filter(Boolean);
  const hasContacts = listing.contact_number || listing.facebook_url || listing.contact_email;

  const step = (dir) => (e) => {
    e.preventDefault();
    e.stopPropagation();
    setPhotoIdx((i) => (i + dir + photos.length) % photos.length);
  };

  const MediaWrap = previewOnly ? 'div' : Link;
  const mediaProps = previewOnly ? {} : { to: `/listing/${listing.id}` };

  return (
    <div className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1.5 hover:shadow-xl dark:border-slate-700 dark:bg-navy-900">
      <MediaWrap {...mediaProps} className="relative block aspect-[4/3] shrink-0 overflow-hidden bg-slate-200 dark:bg-slate-800">
        {photos.length ? (
          <img key={photos[photoIdx]} src={photoUrl(photos[photoIdx])} alt={listing.title} loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <span className="flex h-full items-center justify-center text-sm text-slate-500">No photo yet</span>
        )}
        <span className="absolute left-3 top-3 rounded-lg bg-navy-950/80 px-3 py-1.5 text-sm font-extrabold text-white backdrop-blur">
          ₱{Number(listing.price).toLocaleString()}<span className="text-xs font-medium text-slate-300">/mo</span>
        </span>
        <button
          type="button"
          aria-label={fav ? 'Remove from favorites' : 'Save to favorites'}
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); if (user) toggle(listing.id); else promptLogin(); }}
          className={`absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full shadow-md backdrop-blur transition active:scale-90 ${
            fav ? 'bg-brand-500 text-white' : 'bg-white/90 text-navy-800 hover:bg-white dark:bg-navy-900/90 dark:text-white'
          }`}
        >
          <Heart size={18} fill={fav ? 'currentColor' : 'none'} />
        </button>
        {photos.length > 1 && (
          <>
            <button type="button" aria-label="Previous photo" onClick={step(-1)}
              className="absolute left-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy-800 opacity-0 shadow-md backdrop-blur transition group-hover:opacity-100 hover:bg-white dark:bg-navy-900/90 dark:text-white">
              <ChevronLeft size={18} />
            </button>
            <button type="button" aria-label="Next photo" onClick={step(1)}
              className="absolute right-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy-800 opacity-0 shadow-md backdrop-blur transition group-hover:opacity-100 hover:bg-white dark:bg-navy-900/90 dark:text-white">
              <ChevronRight size={18} />
            </button>
            <span className="absolute bottom-3 left-3 rounded-full bg-navy-950/70 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur">
              {photoIdx + 1}/{photos.length}
            </span>
          </>
        )}
        <button
          type="button"
          aria-label="Quick view"
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); setQuickView(true); }}
          className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-navy-800 opacity-80 shadow-md backdrop-blur transition hover:scale-110 hover:bg-brand-500 hover:text-white hover:opacity-100 group-hover:opacity-100 active:scale-95 dark:bg-navy-900/90 dark:text-white dark:hover:bg-brand-500 dark:hover:text-white"
        >
          <Eye size={17} />
        </button>
      </MediaWrap>

      <div className="flex flex-1 flex-col gap-2.5 p-5">
        <div className="flex items-start justify-between gap-3">
          {previewOnly ? (
            <span className="line-clamp-1 text-lg font-extrabold text-navy-900 dark:text-white">
              {listing.title}
            </span>
          ) : (
            <Link to={`/listing/${listing.id}`} className="line-clamp-1 text-lg font-extrabold text-navy-900 hover:text-brand-600 dark:text-white">
              {listing.title}
            </Link>
          )}
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {(() => { const GI = GENDER_ICON[listing.gender_policy]; return GI ? <GI size={12} weight={previewOnly ? 'bold' : undefined} className={previewOnly ? 'text-brand-600' : ''} /> : null; })()}
            {GENDER[listing.gender_policy] ?? listing.gender_policy}
          </span>
        </div>
        {listing.description && (
          <p className="line-clamp-2 text-sm text-slate-500 dark:text-slate-400">{listing.description}</p>
        )}
        <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 dark:text-slate-400">
          <MapPin size={15} weight={previewOnly ? 'bold' : undefined} className={`shrink-0 ${previewOnly ? 'text-brand-600' : 'text-slate-400'}`} /> {listing.address || 'Tupi, South Cotabato'}
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold text-slate-600 dark:text-slate-300">
          <span className="flex items-center gap-1.5">
            <BedDouble size={15} weight={previewOnly ? 'bold' : undefined} className={previewOnly ? 'text-brand-600' : 'text-slate-400'} />
            {listing.available} of {total} slots left
          </span>
          <span className="flex items-center gap-1.5">
            <UserRound size={15} weight={previewOnly ? 'bold' : undefined} className={previewOnly ? 'text-brand-600' : 'text-slate-400'} /> {GENDER[listing.gender_policy]?.replace(' only', '') ?? listing.gender_policy}
          </span>
        </div>

        {listing.owner_name && (
          <div className="flex items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy-800 text-xs font-extrabold text-white dark:bg-brand-500">
              {listing.owner_name.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-navy-800 dark:text-slate-200">{listing.owner_name}</p>
              <p className="flex items-center gap-1 text-[11px] font-medium text-slate-400">
                <Clock size={11} /> Updated {timeAgo(listing.updated_at)}
              </p>
            </div>
            {hasContacts && (
              <div className="flex items-center gap-1.5">
                {listing.contact_number && (
                  <span className="relative">
                    <ContactIcon label="Call owner" onClick={() => setShowPhone((s) => !s)} hoverClass="hover:bg-brand-500">
                      <Phone size={15} />
                    </ContactIcon>
                    {showPhone && (
                      <span className="bubble-pop absolute bottom-11 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-xl bg-navy-900 px-3 py-1.5 text-xs font-bold text-white shadow-lg dark:bg-white dark:text-navy-900">
                        {listing.contact_number}
                        <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-navy-900 dark:bg-white" />
                      </span>
                    )}
                  </span>
                )}
                {listing.facebook_url && (
                  <ContactIcon label="Facebook profile" href={listing.facebook_url} hoverClass="hover:bg-[#1877F2]">
                    <ThumbsUp size={15} />
                  </ContactIcon>
                )}
                {listing.contact_email && (
                  <ContactIcon label="Email owner" href={`mailto:${listing.contact_email}`} hoverClass="hover:bg-[#EA4335]">
                    <Mail size={15} />
                  </ContactIcon>
                )}
              </div>
            )}
          </div>
        )}

        <div className="mt-auto border-t border-slate-100 pt-3 dark:border-slate-800">
          <DirectionsLink lat={listing.lat} lng={listing.lng} title={listing.title} className="w-full justify-center !rounded-xl !py-2.5" />
        </div>
      </div>
      {quickView && <ListingModal listingId={listing.id} onClose={() => setQuickView(false)} />}
    </div>
  );
}
