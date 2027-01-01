import { lazy, Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, photoUrl } from '../api';
import { useAuth } from '../auth';
import { toast } from '../lib/toast';
import { scoreListings } from '../lib/similarity';
import { semanticScoreListings } from '../lib/semanticSimilarity';
import PhotoGallery from './PhotoGallery';
const MiniMap = lazy(() => import('./MiniMap'));
import Reveal from './Reveal';
import DirectionsLink from './DirectionsLink';
import { useConfirm } from './ConfirmDialog';
import { MapPin, BedDouble, ShieldCheck, CalendarCheck, KeyRound, Loader2, Signpost, UserRound, Wallet, Clock, Phone, Mail, ThumbsUp, DoorOpen, Droplets, Zap, Wifi, Bath, CookingPot, Users, Check, X, Info } from './icons';

const GENDER_LABEL = { male: 'Male', female: 'Female', mixed: 'Mixed' };

const AMENITY = [
  ['water_included', 'Water included', 'Water not included', Droplets],
  ['electricity_included', 'Electricity included', 'Electricity not included', Zap],
  ['wifi', 'WiFi available', 'No WiFi', Wifi],
  ['private_cr', 'Private CR', 'Shared CR', Bath],
  ['cooking_allowed', 'Cooking allowed', 'Cooking not allowed', CookingPot],
];

const card = 'rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-navy-900';
const chip = 'flex items-center gap-1 rounded-full px-3 py-1 text-sm font-semibold ';

// Shared listing-details body: used by the /listing/:id page and the map quick-view modal.
// Props: listing (show.php payload), all (list.php rows for "similar"), semanticEnabled,
// bare (no page padding), compact (modal mode: tighter spacing, no similar-listings section).
export default function ListingDetailsView({ listing: initial, all = [], semanticEnabled = true, bare = false, compact = false }) {
  const { user } = useAuth();
  const [listing, setListing] = useState(initial);
  const [myReservation, setMyReservation] = useState(null);
  const [reserveMsg, setReserveMsg] = useState(null);
  const [reserving, setReserving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [moveIn, setMoveIn] = useState('');
  const [duration, setDuration] = useState('');
  const [semantic, setSemantic] = useState(undefined);
  const { dialog } = useConfirm();

  useEffect(() => { setListing(initial); }, [initial?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (user?.role !== 'student' || !listing?.id) return;
    api('reservations/mine.php')
      .then((rows) => setMyReservation(rows.find((r) => Number(r.listing_id) === Number(listing.id) && ['pending', 'approved'].includes(r.status)) || null))
      .catch(() => {});
  }, [user?.role, listing?.id]);

  const keywordSimilar = scoreListings(listing, all);
  const similar = Array.isArray(semantic) ? semantic : keywordSimilar;

  useEffect(() => {
    if (!semanticEnabled || !listing || all.length === 0) { setSemantic(null); return; }
    let cancelled = false;
    setSemantic(undefined);
    semanticScoreListings(listing, all)
      .then((res) => { if (!cancelled) setSemantic(res); })
      .catch(() => { if (!cancelled) setSemantic(null); });
    return () => { cancelled = true; };
  }, [listing?.id, all, semanticEnabled]);

  const available = listing.total_slots - listing.occupied;
  const reservationLabel = myReservation?.status === 'approved' ? 'Already reserved' : 'Reservation pending';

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
  const hasAmenities = amenities.length > 0 || !!(listing.contact_number || listing.facebook_url || listing.contact_email);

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
    <Reveal delay={80}>
      <div className={card + ' !p-5'}>
        <p className="text-2xl font-extrabold tracking-tight text-brand-600 dark:text-brand-400">
          ₱{Number(listing.price).toLocaleString()}<span className="text-sm font-semibold text-slate-400"> / month</span>
        </p>
        <p className="mt-3 flex items-center gap-2 text-lg font-extrabold text-navy-900 dark:text-white">
          <BedDouble size={21} className="text-brand-500 dark:text-brand-400" />
          <span><span className="text-brand-600 dark:text-brand-400">{available}</span> slot{available === 1 ? '' : 's'} available</span>
        </p>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-brand-500 transition-all"
            style={{ width: `${listing.total_slots ? Math.min(100, Math.round((listing.occupied / listing.total_slots) * 100)) : 0}%` }}
          />
        </div>
        <p className="mt-1.5 text-xs font-semibold text-slate-400">{listing.occupied} of {listing.total_slots} slots booked</p>
        {user?.role === 'student' && !myReservation && available > 0 && !formOpen && (
          <button
            onClick={() => setFormOpen(true)}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 font-bold text-white shadow-md shadow-brand-500/25 transition hover:bg-brand-600"
          >
            <CalendarCheck size={16} /> Request to reserve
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
            className="mt-4 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-slate-200 px-4 py-2.5 text-sm font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            <CalendarCheck size={16} /> {reservationLabel}
          </button>
        )}
        {user?.role === 'student' && !myReservation && available <= 0 && (
          <button disabled
            className="mt-4 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-slate-200 px-4 py-2.5 text-sm font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            No slots left
          </button>
        )}
        {!user && (
          <Link
            to={`/login?next=${encodeURIComponent(`/listing/${listing.id}`)}`}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-navy-800 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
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
      </div>
    </Reveal>
  );

  return (
    <div className={bare ? '' : 'px-5 pb-16 lg:px-[60px]'}>
      {compact && (
        <div className="mb-5">
          <PhotoGallery photos={listing.photos} compact />
        </div>
      )}
      <div className={`${compact ? 'mt-5' : 'mt-6'} grid gap-6 ${compact ? 'lg:grid-cols-5' : 'lg:grid-cols-3'}`}>
        <div className={`space-y-4 ${compact ? 'lg:col-span-3' : 'lg:col-span-2'}`}>
          {!compact && (
            <div className="mb-4">
              <PhotoGallery photos={listing.photos} compact={compact} />
            </div>
          )}
          <Reveal>
            <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white sm:text-4xl">{listing.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className={chip + ' bg-brand-50 text-brand-700 ring-1 ring-brand-200 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-500/30'}>
                <UserRound size={14} className="text-brand-600 dark:text-brand-400" /> {GENDER_LABEL[listing.gender_policy]}
              </span>
              <span className={chip + (listing.status === 'verified'
                ? ' bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30'
                : ' bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400')}>
                <ShieldCheck size={13} /> {listing.status}
              </span>
            </div>
            <p className="mt-4 text-4xl font-extrabold tracking-tight text-brand-600 dark:text-brand-400">
              ₱{Number(listing.price).toLocaleString()}<span className="text-base font-semibold text-slate-400"> / month</span>
            </p>
            {listing.owner_name && (
              <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-slate-500 dark:text-slate-400">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-navy-800 text-xs font-extrabold text-white dark:bg-brand-500">
                  {listing.owner_name.charAt(0).toUpperCase()}
                </span>
                Hosted by <span className="font-bold text-navy-800 dark:text-slate-200">{listing.owner_name}</span>
              </p>
            )}
          </Reveal>
          <div className="lg:hidden">{bookingCard}</div>
          <div className={`grid items-start gap-4 ${compact ? '' : 'xl:grid-cols-2'}`}>
          <Reveal delay={60}>
            <div className={card}>
              <h2 className="mb-3 text-xl font-extrabold text-navy-900 dark:text-white">About this place</h2>
              <p className="whitespace-pre-line text-base leading-relaxed text-slate-600 dark:text-slate-300">{listing.description}</p>
            </div>
          </Reveal>
          {hasAmenities && (
            <Reveal delay={120}>
              <div className={card}>
                <h2 className="mb-4 text-lg font-extrabold text-navy-900 dark:text-white">Amenities &amp; rules</h2>
                <ul className="grid gap-2.5 sm:grid-cols-2">
                  {amenities.map(({ icon: Icon, text, ok }) => (
                    <li key={text} className="flex items-center gap-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300">
                      {ok === false
                        ? <X size={16} weight="bold" className="shrink-0 text-slate-400" />
                        : <Check size={16} weight="bold" className="shrink-0 text-emerald-500 dark:text-emerald-400" />}
                      <Icon size={15} className="shrink-0 text-brand-500 dark:text-brand-400" />
                      {text}
                    </li>
                  ))}
                  {listing.contact_number && (
                    <li className="flex items-center gap-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300">
                      <Check size={16} weight="bold" className="shrink-0 text-emerald-500 dark:text-emerald-400" />
                      <Phone size={15} className="shrink-0 text-brand-500 dark:text-brand-400" />
                      <a href={`tel:${listing.contact_number}`} className="font-bold text-brand-600 underline dark:text-brand-400">{listing.contact_number}</a>
                    </li>
                  )}
                  {listing.facebook_url && (
                    <li className="flex items-center gap-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300">
                      <Check size={16} weight="bold" className="shrink-0 text-emerald-500 dark:text-emerald-400" />
                      <ThumbsUp size={15} className="shrink-0 text-brand-500 dark:text-brand-400" />
                      <a href={listing.facebook_url} target="_blank" rel="noreferrer" className="font-bold text-brand-600 underline dark:text-brand-400">Facebook profile</a>
                    </li>
                  )}
                  {listing.contact_email && (
                    <li className="flex items-center gap-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300">
                      <Check size={16} weight="bold" className="shrink-0 text-emerald-500 dark:text-emerald-400" />
                      <Mail size={15} className="shrink-0 text-brand-500 dark:text-brand-400" />
                      <a href={`mailto:${listing.contact_email}`} className="font-bold text-brand-600 underline dark:text-brand-400">{listing.contact_email}</a>
                    </li>
                  )}
                </ul>
              </div>
            </Reveal>
          )}
          {listing.directions && (
            <Reveal delay={100}>
              <div className="flex gap-4 rounded-2xl border border-brand-200 bg-gradient-to-br from-brand-50 via-white to-brand-100/60 p-5 shadow-sm dark:border-brand-500/30 dark:from-brand-500/15 dark:via-navy-900 dark:to-brand-500/5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-white shadow-md shadow-brand-500/30">
                  <Signpost size={21} />
                </span>
                <div>
                  <h2 className="text-base font-extrabold text-brand-700 dark:text-brand-300">How to find it</h2>
                  <p className="mt-1 text-sm font-medium leading-relaxed text-slate-600 dark:text-slate-300">{listing.directions}</p>
                </div>
              </div>
            </Reveal>
          )}
          <Reveal delay={140}>
            <div className={card}>
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="flex items-center gap-1.5 text-lg font-extrabold text-navy-900 dark:text-white">
                  <MapPin size={19} className="text-brand-500 dark:text-brand-400" /> Location
                </h2>
                <DirectionsLink lat={listing.lat} lng={listing.lng} title={listing.title} directions={listing.directions} />
              </div>
              <Suspense fallback={<div className="skeleton h-40" />}><MiniMap lat={listing.lat} lng={listing.lng} /></Suspense>
              {listing.address && (
                <p className="mt-3 flex items-center gap-1.5 text-sm font-bold text-navy-800 dark:text-slate-200">
                  <MapPin size={15} className="text-brand-500 dark:text-brand-400" /> {listing.address}
                </p>
              )}
              <p className="mt-1 text-xs font-medium text-slate-400">{Number(listing.lat).toFixed(5)}, {Number(listing.lng).toFixed(5)}</p>
            </div>
          </Reveal>
          </div>
        </div>
        <div className={`${compact ? 'lg:col-span-2' : ''} hidden self-start lg:block`}>
          <div className={`sticky ${compact ? 'top-4' : 'top-24'}`}>{bookingCard}</div>
          {!compact && (
            <div className="mt-5">
              <div className={card + ' !p-5'}>
                <h3 className="mb-3 flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-wide text-navy-900 dark:text-white">
                  <Info size={15} className="text-brand-500" /> At a glance
                </h3>
                <ul className="space-y-2.5">
                  {listing.room_type && (
                    <li className="flex items-center justify-between gap-3 text-sm">
                      <span className="flex items-center gap-2 font-medium text-slate-500 dark:text-slate-400"><DoorOpen size={15} className="text-brand-500" /> Room type</span>
                      <span className="font-bold text-navy-900 dark:text-white">{listing.room_type === 'solo' ? 'Solo room' : 'Shared room'}</span>
                    </li>
                  )}
                  <li className="flex items-center justify-between gap-3 text-sm">
                    <span className="flex items-center gap-2 font-medium text-slate-500 dark:text-slate-400"><UserRound size={15} className="text-brand-500" /> Who can stay</span>
                    <span className="font-bold text-navy-900 dark:text-white">{GENDER_LABEL[listing.gender_policy]}</span>
                  </li>
                  <li className="flex items-center justify-between gap-3 text-sm">
                    <span className="flex items-center gap-2 font-medium text-slate-500 dark:text-slate-400"><BedDouble size={15} className="text-brand-500" /> Capacity</span>
                    <span className="font-bold text-navy-900 dark:text-white">{listing.total_slots} slot{listing.total_slots === 1 ? '' : 's'}</span>
                  </li>
                  {listing.deposit !== null && listing.deposit !== undefined && listing.deposit !== '' && (
                    <li className="flex items-center justify-between gap-3 text-sm">
                      <span className="flex items-center gap-2 font-medium text-slate-500 dark:text-slate-400"><Wallet size={15} className="text-brand-500" /> Deposit</span>
                      <span className="font-bold text-navy-900 dark:text-white">₱{Number(listing.deposit).toLocaleString()}</span>
                    </li>
                  )}
                  {listing.curfew_time && (
                    <li className="flex items-center justify-between gap-3 text-sm">
                      <span className="flex items-center gap-2 font-medium text-slate-500 dark:text-slate-400"><Clock size={15} className="text-brand-500" /> Curfew</span>
                      <span className="font-bold text-navy-900 dark:text-white">{String(listing.curfew_time).slice(0, 5)}</span>
                    </li>
                  )}
                  {listing.updated_at && (
                    <li className="flex items-center justify-between gap-3 text-sm">
                      <span className="flex items-center gap-2 font-medium text-slate-500 dark:text-slate-400"><CalendarCheck size={15} className="text-brand-500" /> Last updated</span>
                      <span className="font-bold text-navy-900 dark:text-white">{new Date(listing.updated_at.replace(' ', 'T')).toLocaleDateString()}</span>
                    </li>
                  )}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
      {!compact && similar.length > 0 && (
        <Reveal>
          <div className="mt-8">
            <h2 className="mb-1 text-2xl font-extrabold text-navy-900 dark:text-white sm:text-3xl">Similar <span className="text-brand-500">listings</span></h2>
            {semantic === undefined && <p className="mb-4 text-xs font-medium text-slate-400">Finding the closest matches…</p>}
            <div className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 lg:-mx-[60px] lg:px-[60px] [scrollbar-width:thin]">
              {similar.map((l) => {
                const img = (Array.isArray(l.photos) && l.photos[0]?.path) || l.photo || null;
                return (
                  <Link key={l.id} to={`/listing/${l.id}`}
                    className="group w-52 shrink-0 snap-start overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-700 dark:bg-navy-900 sm:w-56">
                    <div className="relative aspect-[4/3] overflow-hidden bg-slate-200 dark:bg-slate-800">
                      {img ? (
                        <img src={photoUrl(typeof img === 'string' ? img : img.path)} alt={l.title} loading="lazy"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                      ) : (
                        <span className="flex h-full items-center justify-center text-xs text-slate-400">No photo</span>
                      )}
                      <span className="absolute left-2 top-2 rounded-lg bg-navy-950/80 px-2 py-1 text-xs font-extrabold text-white backdrop-blur">
                        ₱{Number(l.price).toLocaleString()}<span className="text-[10px] font-medium text-slate-300">/mo</span>
                      </span>
                    </div>
                    <div className="p-3">
                      <p className="line-clamp-1 text-sm font-extrabold text-navy-900 dark:text-white">{l.title}</p>
                      <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                        <BedDouble size={12} className="text-brand-500" /> {l.available} of {Number(l.total_slots) || 0} slots left
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </Reveal>
      )}
      {dialog}
    </div>
  );
}
