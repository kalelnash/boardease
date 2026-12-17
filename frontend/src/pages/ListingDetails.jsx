import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api, getListings } from '../api';
import { useAuth } from '../auth';
import { scoreListings } from '../lib/similarity';
import PhotoGallery from '../components/PhotoGallery';
import MiniMap from '../components/MiniMap';
import ListingCard from '../components/ListingCard';
import Reveal from '../components/Reveal';
import DirectionsLink from '../components/DirectionsLink';
import { useConfirm } from '../components/ConfirmDialog';
import { MapPin, BedDouble, ShieldCheck, CalendarCheck, KeyRound, Loader2, Signpost, UserRound, Wallet, Clock, Phone, DoorOpen, Droplets, Zap, Wifi, Bath, CookingPot, Users, Check, X } from 'lucide-react';

const GENDER_LABEL = { male: 'Male', female: 'Female', mixed: 'Mixed' };

const AMENITY = [
  ['water_included', 'Water included', 'Water not included', Droplets],
  ['electricity_included', 'Electricity included', 'Electricity not included', Zap],
  ['wifi', 'WiFi available', 'No WiFi', Wifi],
  ['private_cr', 'Private CR', 'Shared CR', Bath],
  ['cooking_allowed', 'Cooking allowed', 'Cooking not allowed', CookingPot],
];

const card = 'rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-navy-900';
const chip = 'flex items-center gap-1 rounded-full px-3 py-1 text-sm font-semibold ';

export default function ListingDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [listing, setListing] = useState(null);
  const [all, setAll] = useState([]);
  const [myReservation, setMyReservation] = useState(null);
  const [error, setError] = useState('');
  const [reserveMsg, setReserveMsg] = useState(null);
  const [reserving, setReserving] = useState(false);
  const { confirm, dialog } = useConfirm();

  useEffect(() => {
    api(`listings/show.php?id=${id}`)
      .then(setListing)
      .catch((e) => setError(e.status === 404 ? 'Listing not found.' : e.message));
    getListings().then(setAll).catch(() => {});
    if (user?.role === 'student') {
      api('reservations/mine.php')
        .then((rows) => setMyReservation(rows.find((r) => Number(r.listing_id) === Number(id) && ['pending', 'approved'].includes(r.status)) || null))
        .catch(() => {});
    }
  }, [id, user?.role]);

  if (error) return <p className="px-5 py-12 text-center font-semibold text-red-600 lg:px-[60px]">{error}</p>;
  if (!listing) return <p className="px-5 py-12 text-center text-slate-500 lg:px-[60px]">Loading…</p>;

  const available = listing.total_slots - listing.occupied;
  const similar = scoreListings(listing, all);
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
  const hasAmenities = amenities.length > 0 || !!listing.contact_number;

  const reserve = async () => {
    if (!(await confirm(`Request a slot at "${listing.title}"? The owner will review your request.`))) return;
    setReserving(true);
    setReserveMsg(null);
    try {
      await api('reservations/create.php', { method: 'POST', body: { listing_id: Number(id) } });
      setReserveMsg({ ok: true, text: 'Reservation request sent! The owner will review it.' });
      const [updated, rows] = await Promise.all([
        api(`listings/show.php?id=${id}`),
        api('reservations/mine.php'),
      ]);
      setListing(updated);
      setMyReservation(rows.find((r) => Number(r.listing_id) === Number(id) && ['pending', 'approved'].includes(r.status)) || null);
    } catch (e) {
      setReserveMsg({ ok: false, text: e.message });
    } finally {
      setReserving(false);
    }
  };

  return (
    <div className="px-5 pb-16 pt-8 lg:px-[60px]">
      <PhotoGallery photos={listing.photos} />
      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Reveal>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white sm:text-4xl">{listing.title}</h1>
              <span className={chip + ' bg-navy-50 text-navy-700 dark:bg-navy-800 dark:text-navy-200'}>
                <UserRound size={13} /> {GENDER_LABEL[listing.gender_policy]}
              </span>
              <span className={chip + (listing.status === 'verified'
                ? ' bg-navy-50 text-navy-700 dark:bg-navy-800 dark:text-navy-200'
                : ' bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400')}>
                <ShieldCheck size={13} /> {listing.status}
              </span>
            </div>
            <p className="mt-3 text-4xl font-extrabold text-brand-600">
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
                    <li key={text} className="flex items-center gap-2.5 text-sm font-medium text-slate-600 dark:text-slate-300">
                      {ok === false
                        ? <X size={16} className="shrink-0 text-slate-400" />
                        : <Check size={16} className="shrink-0 text-brand-500" />}
                      <Icon size={15} className="shrink-0 text-navy-400 dark:text-navy-300" />
                      {text}
                    </li>
                  ))}
                  {listing.contact_number && (
                    <li className="flex items-center gap-2.5 text-sm font-medium text-slate-600 dark:text-slate-300">
                      <Check size={16} className="shrink-0 text-brand-500" />
                      <Phone size={15} className="shrink-0 text-navy-400 dark:text-navy-300" />
                      <a href={`tel:${listing.contact_number}`} className="font-bold text-brand-600 underline dark:text-brand-400">{listing.contact_number}</a>
                    </li>
                  )}
                </ul>
              </div>
            </Reveal>
          )}
          {listing.directions && (
            <Reveal delay={100}>
              <div className="flex gap-3 rounded-2xl border border-brand-200 bg-brand-50 p-5 dark:border-brand-500/30 dark:bg-brand-500/10">
                <Signpost size={22} className="mt-0.5 shrink-0 text-brand-600" />
                <div>
                  <h2 className="font-bold text-brand-700 dark:text-brand-300">How to find it</h2>
                  <p className="mt-1 text-sm font-medium leading-relaxed text-brand-700/80 dark:text-brand-200/80">{listing.directions}</p>
                </div>
              </div>
            </Reveal>
          )}
          <Reveal delay={140}>
            <div className={card}>
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="flex items-center gap-1.5 text-lg font-extrabold text-navy-900 dark:text-white">
                  <MapPin size={18} className="text-brand-500" /> Location
                </h2>
                <DirectionsLink lat={listing.lat} lng={listing.lng} title={listing.title} directions={listing.directions} />
              </div>
              <MiniMap lat={listing.lat} lng={listing.lng} />
              {listing.address && (
                <p className="mt-3 flex items-center gap-1.5 text-sm font-bold text-navy-800 dark:text-slate-200">
                  <MapPin size={15} className="text-brand-500" /> {listing.address}
                </p>
              )}
              <p className="mt-1 text-xs font-medium text-slate-400">{Number(listing.lat).toFixed(5)}, {Number(listing.lng).toFixed(5)}</p>
            </div>
          </Reveal>
        </div>
        <div>
          <Reveal delay={80}>
            <div className={card + ' !p-5'}>
              <p className="flex items-center gap-2 text-lg font-extrabold text-navy-900 dark:text-white">
                <BedDouble size={20} className="text-brand-500" />
                {available} slot{available === 1 ? '' : 's'} available
              </p>
              <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">of {listing.total_slots} total</p>
              {user?.role === 'student' && (
                <button
                  onClick={reserve}
                  disabled={reserving || available <= 0 || !!myReservation}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 font-bold text-white shadow-md shadow-brand-500/25 transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-slate-300 dark:disabled:bg-slate-700"
                >
                  {reserving ? <Loader2 size={16} className="animate-spin" /> : <CalendarCheck size={16} />}
                  {myReservation ? reservationLabel : available <= 0 ? 'No slots left' : reserving ? 'Sending…' : 'Request to reserve'}
                </button>
              )}
              {!user && (
                <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                  <Link to="/login" className="inline-flex items-center gap-1 font-semibold text-brand-600 underline dark:text-brand-400">
                    <KeyRound size={14} /> Log in
                  </Link> as a student to reserve a slot.
                </p>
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
        </div>
      </div>
      {similar.length > 0 && (
        <Reveal>
          <div className="mt-14">
            <h2 className="mb-6 text-3xl font-extrabold text-navy-900 dark:text-white">Similar <span className="text-brand-500">listings</span></h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {similar.map((l) => <ListingCard key={l.id} listing={l} />)}
            </div>
          </div>
        </Reveal>
      )}
      {dialog}
    </div>
  );
}
