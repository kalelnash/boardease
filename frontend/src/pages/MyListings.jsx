import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, photoUrl, invalidateListings } from '../api';
import ListingForm from '../components/ListingForm';
import PhotoUpload from '../components/PhotoUpload';
import SlotControls from '../components/SlotControls';
import ReservationInbox from '../components/ReservationInbox';

const STATUS_STYLE = {
  pending: 'bg-amber-100 text-amber-700',
  verified: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-700',
};

export default function MyListings() {
  const [listings, setListings] = useState([]);
  const [photos, setPhotos] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = () => {
    api('listings/mine.php')
      .then((data) => {
        setListings(data);
        const map = {};
        data.forEach((l) => { map[l.id] = l.photos || []; });
        setPhotos(map);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  if (loading) return <p className="py-8 text-center text-slate-500">Loading…</p>;
  if (error) return <p className="py-8 text-center text-red-600">{error}</p>;

  return (
    <div className="py-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="font-display text-3xl font-semibold text-lagoon-950">My listings</h1>
        <button onClick={() => { setEditing(null); setShowForm(!showForm); }}
          className="flex items-center gap-1.5 rounded-lg bg-lagoon-700 px-4 py-2 text-sm font-semibold text-white hover:bg-lagoon-800">
          {showForm ? 'Close form' : '+ New listing'}
        </button>
      </div>

      {showForm && (
        <div className="mb-6">
          <ListingForm listing={editing} onSaved={() => { setShowForm(false); setEditing(null); invalidateListings(); load(); }} />
        </div>
      )}

      <div className="mb-8 space-y-4">
        {listings.length === 0 && <p className="text-stone-500">No listings yet — create your first one.</p>}
        {listings.map((l) => (
          <div key={l.id} className="rounded-3xl border border-lagoon-100 bg-cream p-4 shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {photos[l.id]?.[0] && (
                  <img src={photoUrl(photos[l.id][0].path)} alt="" className="h-14 w-20 rounded-md object-cover" />
                )}
                <div>
                  <p className="font-semibold text-slate-800">{l.title}</p>
                  <p className="text-sm text-slate-500">₱{Number(l.price).toLocaleString()}/mo · {l.total_slots} slots</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`rounded-full px-3 py-1 text-sm font-bold ${STATUS_STYLE[l.status] ?? 'bg-stone-100 text-stone-500'}`}>{l.status}</span>
                <SlotControls listing={l} onChanged={load} />
                <button onClick={() => { setEditing(l); setShowForm(true); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="rounded-md bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-200">
                  Edit
                </button>
                {l.status === 'verified' && (
                  <Link to={`/listing/${l.id}`} className="text-sm text-emerald-700 underline">View</Link>
                )}
              </div>
            </div>
            <div className="mt-3 border-t border-slate-100 pt-3">
              <PhotoUpload listingId={l.id} photos={photos[l.id]} onChanged={load} />
            </div>
          </div>
        ))}
      </div>

      <ReservationInbox />
    </div>
  );
}
