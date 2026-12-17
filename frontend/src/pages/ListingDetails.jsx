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
import { MapPin, BedDouble, ShieldCheck, CalendarCheck, KeyRound, Loader2, Signpost, UserRound } from 'lucide-react';

const GENDER_LABEL = { male: 'Male', female: 'Female', mixed: 'Mixed' };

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

  if (error) return <p className="py-12 text-center text-red-600">{error}</p>;
  if (!listing) return <p className="py-12 text-center text-stone-500">Loading…</p>;

  const available = listing.total_slots - listing.occupied;
  const similar = scoreListings(listing, all);
  const reservationLabel = myReservation?.status === 'approved' ? 'Already reserved' : 'Reservation pending';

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
    <div className="py-6">
      <PhotoGallery photos={listing.photos} />
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Reveal>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-3xl font-semibold text-lagoon-950">{listing.title}</h1>
              <span className="flex items-center gap-1 rounded-full bg-lagoon-100 px-3 py-1 text-sm font-medium text-lagoon-800">
                <UserRound size={13} /> {GENDER_LABEL[listing.gender_policy]}
              </span>
              <span className={`flex items-center gap-1 rounded-full px-3 py-1 text-sm font-medium ${listing.status === 'verified' ? 'bg-lagoon-100 text-lagoon-800' : 'bg-coral-100 text-coral-800'}`}>
                <ShieldCheck size={13} /> {listing.status}
              </span>
            </div>
            <p className="mt-2 text-3xl font-bold text-lagoon-700">₱{Number(listing.price).toLocaleString()}<span className="text-base font-normal text-stone-400">/month</span></p>
          </Reveal>
          <Reveal delay={60}>
            <div className="rounded-3xl border border-lagoon-100 bg-cream p-6 shadow-md">
              <h2 className="mb-3 font-display text-xl font-bold text-lagoon-950">About this place</h2>
              <p className="whitespace-pre-line text-base leading-relaxed text-stone-600">{listing.description}</p>
            </div>
          </Reveal>
          {listing.directions && (
            <Reveal delay={100}>
              <div className="flex gap-3 rounded-3xl border border-coral-200 bg-coral-50 p-5 shadow-sm">
                <Signpost size={22} className="mt-0.5 shrink-0 text-coral-600" />
                <div>
                  <h2 className="font-display font-bold text-coral-900">How to find it</h2>
                  <p className="mt-1 text-sm font-medium leading-relaxed text-coral-900/80">{listing.directions}</p>
                </div>
              </div>
            </Reveal>
          )}
          <Reveal delay={140}>
            <div className="rounded-3xl border border-lagoon-100 bg-cream p-5 shadow-md">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="flex items-center gap-1.5 font-display text-lg font-bold text-lagoon-950">
                  <MapPin size={18} className="text-lagoon-600" /> Location
                </h2>
                <DirectionsLink lat={listing.lat} lng={listing.lng} title={listing.title} directions={listing.directions} />
              </div>
              <MiniMap lat={listing.lat} lng={listing.lng} />
              <p className="mt-2 text-sm font-medium text-stone-400">{Number(listing.lat).toFixed(5)}, {Number(listing.lng).toFixed(5)}</p>
            </div>
          </Reveal>
        </div>
        <div>
          <Reveal delay={80}>
            <div className="rounded-3xl border border-lagoon-100 bg-cream p-5 shadow-md">
              <p className="flex items-center gap-2 text-lg font-extrabold text-lagoon-950">
                <BedDouble size={20} className="text-lagoon-600" />
                {available} slot{available === 1 ? '' : 's'} available
              </p>
              <p className="mt-0.5 text-sm text-stone-500">of {listing.total_slots} total</p>
              {user?.role === 'student' && (
                <button
                  onClick={reserve}
                  disabled={reserving || available <= 0 || !!myReservation}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-lagoon-700 px-4 py-2.5 font-extrabold text-white shadow-md shadow-lagoon-700/25 transition hover:bg-lagoon-800 disabled:cursor-not-allowed disabled:bg-stone-300"
                >
                  {reserving ? <Loader2 size={16} className="animate-spin" /> : <CalendarCheck size={16} />}
                  {myReservation ? reservationLabel : available <= 0 ? 'No slots left' : reserving ? 'Sending…' : 'Request to reserve'}
                </button>
              )}
              {!user && (
                <p className="mt-4 text-sm text-stone-500">
                  <Link to="/login" className="inline-flex items-center gap-1 font-semibold text-lagoon-700 underline">
                    <KeyRound size={14} /> Log in
                  </Link> as a student to reserve a slot.
                </p>
              )}
              {user?.role === 'owner' && <p className="mt-4 text-sm text-stone-500">Owners can't reserve their own listing.</p>}
              {reserveMsg && (
                <p className={`mt-3 flex items-start gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold ${reserveMsg.ok ? 'bg-lagoon-50 text-lagoon-800' : 'bg-red-50 text-red-700'}`}>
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
          <div className="mt-12">
            <h2 className="mb-4 font-display text-2xl font-bold text-lagoon-950">Similar listings</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {similar.map((l) => <ListingCard key={l.id} listing={l} />)}
            </div>
          </div>
        </Reveal>
      )}
      {dialog}
    </div>
  );
}
