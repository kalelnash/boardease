import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api, getListings } from '../api';
import { useAuth } from '../auth';
import { scoreListings } from '../lib/similarity';
import PhotoGallery from '../components/PhotoGallery';
import MiniMap from '../components/MiniMap';
import ListingCard from '../components/ListingCard';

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
  if (!listing) return <p className="py-12 text-center text-slate-500">Loading…</p>;

  const available = listing.total_slots - listing.occupied;
  const similar = scoreListings(listing, all);
  const reservationLabel = myReservation?.status === 'approved' ? 'Already reserved' : 'Reservation pending';

  const reserve = async () => {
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
        <div className="lg:col-span-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-800">{listing.title}</h1>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-600">
              {GENDER_LABEL[listing.gender_policy]}
            </span>
            <span className={`rounded-full px-3 py-1 text-sm font-medium ${listing.status === 'verified' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
              {listing.status}
            </span>
          </div>
          <p className="mt-2 text-3xl font-bold text-emerald-700">₱{Number(listing.price).toLocaleString()}<span className="text-base font-normal text-slate-500">/month</span></p>
          <p className="mt-4 whitespace-pre-line text-slate-700">{listing.description}</p>
          <div className="mt-6">
            <h2 className="mb-2 font-semibold text-slate-800">Location</h2>
            <MiniMap lat={listing.lat} lng={listing.lng} />
            <p className="mt-1 text-sm text-slate-500">{Number(listing.lat).toFixed(5)}, {Number(listing.lng).toFixed(5)}</p>
          </div>
        </div>
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-lg font-semibold text-slate-800">{available} slot{available === 1 ? '' : 's'} available</p>
            <p className="text-sm text-slate-500">of {listing.total_slots} total</p>
            {user?.role === 'student' && (
              <button
                onClick={reserve}
                disabled={reserving || available <= 0 || !!myReservation}
                className="mt-4 w-full rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {myReservation ? reservationLabel : available <= 0 ? 'No slots left' : reserving ? 'Sending…' : 'Request to reserve'}
              </button>
            )}
            {!user && (
              <p className="mt-4 text-sm text-slate-500">
                <Link to="/login" className="text-emerald-700 underline">Log in</Link> as a student to reserve a slot.
              </p>
            )}
            {user?.role === 'owner' && <p className="mt-4 text-sm text-slate-500">Owners can't reserve their own listing.</p>}
            {reserveMsg && <p className={`mt-3 text-sm ${reserveMsg.ok ? 'text-emerald-700' : 'text-red-600'}`}>{reserveMsg.text}</p>}
          </div>
        </div>
      </div>
      {similar.length > 0 && (
        <div className="mt-10">
          <h2 className="mb-4 text-xl font-bold text-slate-800">Similar listings</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map((l) => <ListingCard key={l.id} listing={l} />)}
          </div>
        </div>
      )}
    </div>
  );
}
