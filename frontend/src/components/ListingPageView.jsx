import { lazy, Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import { toast } from '../lib/toast';
import { useFavorites } from '../lib/favorites';
import { promptLogin } from '../lib/authPrompt';
import PhotoGallery from './PhotoGallery';
import DirectionsLink from './DirectionsLink';
import Reveal from './Reveal';
import {
  BedDouble, Bath, CalendarCheck, Check, ChevronLeft, Clock, CookingPot, DoorOpen,
  Droplets, Heart, KeyRound, Loader2, Mail, MapPin, Mars, Phone, ShieldCheck,
  Signpost, ThumbsUp, Users, Venus, VenusAndMars, Wallet, Wifi, X, Zap,
} from './icons';

const MiniMap = lazy(() => import('./MiniMap'));

const GENDER_LABEL = { male: 'Male only', female: 'Female only', mixed: 'Mixed' };
const GENDER_ICON = { male: Mars, female: Venus, mixed: VenusAndMars };

const AMENITY = [
  ['water_included', 'Water included', 'Water not included', Droplets],
  ['electricity_included', 'Electricity included', 'Electricity not included', Zap],
  ['wifi', 'WiFi available', 'No WiFi', Wifi],
  ['private_cr', 'Private CR', 'Shared CR', Bath],
  ['cooking_allowed', 'Cooking allowed', 'Cooking not allowed', CookingPot],
];

const card = 'rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-navy-900';
const chip = 'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold ';

// Full-page listing body for /listing/:id. The quick-view modal keeps using
// ListingDetailsView — this is a separate, roomier layout.
export default function ListingPageView({ listing: initial }) {
  const { user } = useAuth();
  const { isFavorite, toggle } = useFavorites();
  const [listing, setListing] = useState(initial);
  const [myReservation, setMyReservation] = useState(null);
  const [reserveMsg, setReserveMsg] = useState(null);
  const [reserving, setReserving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [moveIn, setMoveIn] = useState('');
  const [duration, setDuration] = useState('');

  useEffect(() => { setListing(initial); }, [initial?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (user?.role !== 'student' || !listing?.id) return;
    api('reservations/mine.php')
      .then((rows) => setMyReservation(rows.find((r) => Number(r.listing_id) === Number(listing.id) && ['pending', 'approved'].includes(r.status)) || null))
      .catch(() => {});
  }, [user?.role, listing?.id]);

  const available = listing.total_slots - listing.occupied;
  const fav = isFavorite(listing.id);
  const GenderIcon = GENDER_ICON[listing.gender_policy];
  const canSeeContact = myReservation?.status === 'approved' || user?.role === 'owner' || user?.role === 'admin';

  const boolText = (v) => (v === null || v === undefined ? null : Number(v) === 1 ? 'yes' : 'no');
  const amenities = [];
  if (listing.room_type) amenities.push({ icon: DoorOpen, text: listing.room_type === 'solo' ? 'Solo room' : 'Shared room' });
  if (listing.deposit !== null && listing.deposit !== undefined && listing.deposit !== '') {
    amenities.push({ icon: Wallet, text: `₱${Number(listing.deposit).toLocaleString()} deposit` });
  }
  for (const [key, yesText, noText, Icon] of AMENITY) {
    const b = boolText(listing[key]);
    if (b) amenities.push({ icon: Icon, text: b === 'yes' ? yesText : noText, ok: b === 'yes' });
  }
  if (listing.curfew_time) amenities.push({ icon: Clock, text: `Curfew at ${String(listing.curfew_time).slice(0, 5)}` });
  if (listing.visitor_policy) amenities.push({ icon: Users, text: listing.visitor_policy });

  const today = new Date().toISOString().slice(0, 10);

  const reserve = async () => {
    setReserving(true);
    setReserveMsg(null);
    try {
      await api('reservations/create.php', {
        method: 'POST',
        body: {
          listing_id: Number(listing.id),
          ...(moveIn ? { move_in_date: moveIn } : {}),
          ...(duration ? { duration_months: Number(duration) } : {}),
        },
      });
      toast.success('Reservation sent');
      setReserveMsg({ ok: true, text: 'Reservation request sent! The owner will review it.' });
      setFormOpen(false);
      const [updated, rows] = await Promise.all([
        api(`listings/show.php?id=${listing.id}`),
        api('reservations/mine.php'),
      ]);
      setListing(updated);
      setMyReservation(rows.find((r) => Number(r.listing_id) === Number(listing.id) && ['pending', 'approved'].includes(r.status)) || null);
    } catch (e) {
      toast.error('Request failed');
      setReserveMsg({ ok: false, text: e.message });
    } finally {
      setReserving(false);
    }
  };

  const bookingCard = (
    <div className={card + ' !p-5'}>
      <p className="text-3xl font-extrabold tracking-tight text-brand-600 dark:text-brand-400">
        ₱{Number(listing.price).toLocaleString()}<span className="text-sm font-semibold text-slate-400"> / month</span>
      </p>
      <p className="mt-3 flex items-center gap-2 text-base font-extrabold text-navy-900 dark:text-white">
        <BedDouble size={20} className="text-brand-500 dark:text-brand-400" />
        <span><span className="text-brand-600 dark:text-brand-400">{available}</span> slot{available === 1 ? '' : 's'} available</span>
      </p>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-brand-500 transition-all"
          style={{ width: `${listing.total_slots ? Math.min(100, Math.round((listing.occupied / listing.total_slots) * 100)) : 0}%` }}
        />
      </div>
      <p className="mt-1.5 text-xs font-semibold text-slate-400">{listing.occupied} of {listing.total_slots} slots booked</p>

      {user?.role === 'student' && !myReservation && available > 0 && !formOpen && (
        <button
          onClick={() => setFormOpen(true)}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 px-4 py-3 font-bold text-white shadow-md shadow-brand-500/25 transition hover:bg-brand-600"
        >
          <CalendarCheck size={17} /> Reserve a slot
        </button>
      )}
      {user?.role === 'student' && !myReservation && available > 0 && formOpen && (
        <div className="mt-4 space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
          <p className="text-sm font-bold text-navy-900 dark:text-white">When do you want to move in?</p>
          <label className="block">
            <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-400">Move-in date</span>
            <input type="date" min={today} value={moveIn} onChange={(e) => setMoveIn(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-navy-900 outline-none transition focus:border-brand-500 dark:border-slate-600 dark:bg-navy-950 dark:text-white" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-400">How long (months)</span>
            <select value={duration} onChange={(e) => setDuration(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-navy-900 outline-none transition focus:border-brand-500 dark:border-slate-600 dark:bg-navy-950 dark:text-white">
              <option value="">Not sure yet</option>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((m) => <option key={m} value={m}>{m} month{m > 1 ? 's' : ''}</option>)}
            </select>
          </label>
          <div className="flex gap-2 pt-1">
            <button onClick={reserve} disabled={reserving}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-brand-500/25 transition hover:bg-brand-600 disabled:opacity-60">
              {reserving ? <Loader2 size={15} className="animate-spin" /> : <CalendarCheck size={15} />}
              {reserving ? 'Sending…' : 'Send request'}
            </button>
            <button onClick={() => setFormOpen(false)} disabled={reserving}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800">
              Cancel
            </button>
          </div>
        </div>
      )}
      {user?.role === 'student' && myReservation && (
        <button disabled
          className="mt-4 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-slate-200 px-4 py-3 text-sm font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          <CalendarCheck size={16} /> {myReservation.status === 'approved' ? 'Already reserved' : 'Reservation pending'}
        </button>
      )}
      {user?.role === 'student' && !myReservation && available <= 0 && (
        <button disabled
          className="mt-4 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-slate-200 px-4 py-3 text-sm font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          No slots left
        </button>
      )}
      {!user && (
        <Link
          to={`/login?next=${encodeURIComponent(`/listing/${listing.id}`)}`}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-navy-800 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <KeyRound size={15} /> Log in to reserve a slot
        </Link>
      )}
      {user?.role === 'owner' && <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">Owners can't reserve their own listing.</p>}
      {reserveMsg && (
        <p className={`mt-3 flex items-start gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold ${reserveMsg.ok ? 'bg-navy-50 text-navy-800 dark:bg-navy-800/60 dark:text-navy-100' : 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300'}`}>
          {reserveMsg.ok ? <ShieldCheck size={15} className="mt-0.5 shrink-0" /> : <span className="mt-0.5">⚠</span>}
          {reserveMsg.text}
        </p>
      )}

      <button
        type="button"
        onClick={() => { if (user) toggle(listing.id); else promptLogin(); }}
        className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition ${
          fav
            ? 'border-brand-300 bg-brand-50 text-brand-600 dark:border-brand-500/40 dark:bg-brand-500/10 dark:text-brand-300'
            : 'border-slate-200 text-navy-800 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800'
        }`}
      >
        <Heart size={16} fill={fav ? 'currentColor' : 'none'} className={fav ? '' : 'text-brand-500'} />
        {fav ? 'Saved to favorites' : 'Save to favorites'}
      </button>

      {listing.owner_name && (
        <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Hosted by</p>
          <div className="mt-2 flex items-center gap-2.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy-800 text-sm font-extrabold text-white dark:bg-brand-500">
              {listing.owner_name.charAt(0).toUpperCase()}
            </span>
            <p className="min-w-0 flex-1 truncate text-sm font-bold text-navy-900 dark:text-white">{listing.owner_name}</p>
          </div>
          {canSeeContact && (listing.contact_number || listing.facebook_url || listing.contact_email) && (
            <div className="mt-3 space-y-2">
              {listing.contact_number && (
                <a href={`tel:${listing.contact_number}`}
                  className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-navy-800 transition hover:border-brand-300 hover:text-brand-600 dark:border-slate-600 dark:text-slate-200 dark:hover:text-brand-300">
                  <Phone size={15} className="shrink-0 text-brand-500" /> {listing.contact_number}
                </a>
              )}
              {listing.facebook_url && (
                <a href={listing.facebook_url} target="_blank" rel="noreferrer"
                  className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-navy-800 transition hover:border-brand-300 hover:text-brand-600 dark:border-slate-600 dark:text-slate-200 dark:hover:text-brand-300">
                  <ThumbsUp size={15} className="shrink-0 text-brand-500" /> Facebook profile
                </a>
              )}
              {listing.contact_email && (
                <a href={`mailto:${listing.contact_email}`}
                  className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-navy-800 transition hover:border-brand-300 hover:text-brand-600 dark:border-slate-600 dark:text-slate-200 dark:hover:text-brand-300">
                  <Mail size={15} className="shrink-0 text-brand-500" /> {listing.contact_email}
                </a>
              )}
            </div>
          )}
          {!canSeeContact && user?.role === 'student' && myReservation?.status !== 'approved' && (
            <p className="mt-3 text-xs font-medium text-slate-400">
              Contact details are shared once your reservation is approved.
            </p>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="px-5 pb-16 lg:px-[60px]">
      <Reveal>
        <Link to="/rooms" className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-500 transition hover:text-brand-600 dark:text-slate-400">
          <ChevronLeft size={16} /> Back to rooms
        </Link>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white sm:text-4xl">{listing.title}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className={chip + (listing.status === 'verified'
            ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30'
            : 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400')}>
            <ShieldCheck size={14} /> {listing.status === 'verified' ? 'Verified' : listing.status}
          </span>
          {GenderIcon && (
            <span className={chip + 'bg-brand-50 text-brand-700 ring-1 ring-brand-200 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-500/30'}>
              <GenderIcon size={14} className="text-brand-600 dark:text-brand-400" /> {GENDER_LABEL[listing.gender_policy]}
            </span>
          )}
          {listing.room_type && (
            <span className={chip + 'bg-slate-100 text-slate-600 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700'}>
              <DoorOpen size={14} className="text-brand-500" /> {listing.room_type === 'solo' ? 'Solo room' : 'Shared room'}
            </span>
          )}
        </div>
      </Reveal>

      <div className="mt-5">
        <PhotoGallery photos={listing.photos} mosaic />
      </div>

      <div className="lg:hidden">{bookingCard}</div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Reveal delay={60}>
            <div className={card}>
              <h2 className="mb-3 text-xl font-extrabold text-navy-900 dark:text-white">About this place</h2>
              <p className="whitespace-pre-line text-base leading-relaxed text-slate-600 dark:text-slate-300">{listing.description}</p>
            </div>
          </Reveal>

          {amenities.length > 0 && (
            <Reveal delay={100}>
              <div className={card}>
                <h2 className="mb-4 text-lg font-extrabold text-navy-900 dark:text-white">Amenities &amp; rules</h2>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {amenities.map(({ icon: Icon, text, ok }) => (
                    <li key={text} className="flex items-center gap-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300">
                      {ok === true && <Check size={16} weight="bold" className="shrink-0 text-emerald-500 dark:text-emerald-400" />}
                      {ok === false && <X size={16} weight="bold" className="shrink-0 text-slate-400" />}
                      <Icon size={16} className="shrink-0 text-brand-500 dark:text-brand-400" />
                      {text}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          )}

          <Reveal delay={140}>
            <div className={card}>
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-navy-900 dark:text-white">
                  <MapPin size={20} className="text-brand-500 dark:text-brand-400" /> Location
                </h2>
                <DirectionsLink lat={listing.lat} lng={listing.lng} title={listing.title} directions={listing.directions} />
              </div>
              {listing.directions && (
                <div className="mb-4 flex gap-3.5 rounded-xl border border-brand-200 bg-gradient-to-br from-brand-50 via-white to-brand-100/60 p-4 dark:border-brand-500/30 dark:from-brand-500/15 dark:via-navy-900 dark:to-brand-500/5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-white shadow-md shadow-brand-500/30">
                    <Signpost size={19} />
                  </span>
                  <div>
                    <h3 className="text-sm font-extrabold text-brand-700 dark:text-brand-300">How to find it</h3>
                    <p className="mt-1 text-sm font-medium leading-relaxed text-slate-600 dark:text-slate-300">{listing.directions}</p>
                  </div>
                </div>
              )}
              <Suspense fallback={<div className="skeleton h-40" />}><MiniMap lat={listing.lat} lng={listing.lng} /></Suspense>
              {listing.address && (
                <p className="mt-3 flex items-center gap-1.5 text-sm font-bold text-navy-800 dark:text-slate-200">
                  <MapPin size={15} className="shrink-0 text-brand-500 dark:text-brand-400" /> {listing.address}
                </p>
              )}
              <p className="mt-1 text-xs font-medium text-slate-400">{Number(listing.lat).toFixed(5)}, {Number(listing.lng).toFixed(5)}</p>
            </div>
          </Reveal>
        </div>

        <div className="hidden self-start lg:block">
          <div className="sticky top-24">{bookingCard}</div>
        </div>
      </div>
    </div>
  );
}
