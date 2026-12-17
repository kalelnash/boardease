import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, photoUrl, invalidateListings } from '../api';
import ListingForm from '../components/ListingForm';
import PhotoUpload from '../components/PhotoUpload';
import SlotControls from '../components/SlotControls';
import ReservationInbox from '../components/ReservationInbox';
import { Plus, Pencil, ExternalLink, Store, X } from 'lucide-react';
import { useConfirm } from '../components/ConfirmDialog';

const STATUS_STYLE = {
  pending: 'bg-brand-50 text-brand-700 ring-1 ring-brand-200 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-500/30',
  verified: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30',
  rejected: 'bg-red-50 text-red-700 ring-1 ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-500/30',
};

export default function MyListings() {
  const [listings, setListings] = useState([]);
  const [photos, setPhotos] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const { confirm, dialog } = useConfirm();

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

  const removeListing = async (l) => {
    if (!(await confirm(`Delete "${l.title}"? This permanently removes the listing and its photos. It can't be undone.`))) return;
    try {
      await api('listings/delete.php', { method: 'POST', body: { id: l.id } });
      invalidateListings();
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  if (loading) return <p className="px-5 py-12 text-center text-slate-500 lg:px-[60px]">Loading your listings…</p>;
  if (error) return <p className="px-5 py-12 text-center font-semibold text-red-600 lg:px-[60px]">{error}</p>;

  return (
    <div className="px-5 pb-16 pt-8 lg:px-[60px]">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-500">Owner dashboard</p>
          <h1 className="mt-1 text-4xl font-extrabold tracking-tight text-navy-900 dark:text-white">
            My <span className="text-brand-500">listings</span>
          </h1>
          <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
            {listings.length} {listings.length === 1 ? 'listing' : 'listings'} · manage rooms, photos, slots and reservation requests
          </p>
        </div>
        <button onClick={() => { setEditing(null); setShowForm(!showForm); }}
          className="flex items-center gap-2 rounded-xl bg-brand-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-600 active:scale-95">
          {showForm ? <X size={17} /> : <Plus size={17} />}
          {showForm ? 'Close form' : 'New listing'}
        </button>
      </div>

      {showForm && (
        <div className="mb-8">
          <ListingForm listing={editing} onSaved={() => { setShowForm(false); setEditing(null); invalidateListings(); load(); }} />
        </div>
      )}

      <div className="mb-10 space-y-5">
        {listings.length === 0 && (
          <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-10 text-center dark:border-slate-700 dark:bg-navy-900">
            <Store size={40} className="mx-auto mb-3 text-slate-300 dark:text-slate-600" />
            <p className="text-lg font-bold text-navy-900 dark:text-white">No listings yet</p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Create your first boarding house — it goes live after admin review.</p>
          </div>
        )}
        {listings.map((l) => (
          <div key={l.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-lg dark:border-slate-700 dark:bg-navy-900">
            <div className="flex flex-wrap items-center gap-4 p-5">
              {photos[l.id]?.[0] ? (
                <img src={photoUrl(photos[l.id][0].path)} alt="" className="h-20 w-28 shrink-0 rounded-xl object-cover" />
              ) : (
                <div className="flex h-20 w-28 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-300 dark:bg-navy-800">
                  <Store size={26} />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-lg font-extrabold text-navy-900 dark:text-white">{l.title}</p>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${STATUS_STYLE[l.status] ?? 'bg-slate-100 text-slate-500 dark:bg-slate-800'}`}>{l.status}</span>
                </div>
                <p className="mt-0.5 text-sm font-semibold text-slate-500 dark:text-slate-400">
                  <span className="font-extrabold text-brand-600">₱{Number(l.price).toLocaleString()}</span>/mo
                  {' · '}{l.total_slots} slots · {l.occupied} occupied
                  {l.room_type && ` · ${l.room_type === 'solo' ? 'Solo' : 'Shared'} room`}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <SlotControls listing={l} onChanged={load} />
                <button onClick={() => { setEditing(l); setShowForm(true); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="flex items-center gap-1.5 rounded-lg bg-navy-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-navy-800 dark:bg-navy-600 dark:hover:bg-navy-500">
                  <Pencil size={14} /> Edit
                </button>
                {l.status === 'verified' && (
                  <Link to={`/listing/${l.id}`}
                    className="flex items-center gap-1.5 rounded-lg border-2 border-brand-500 px-4 py-2 text-sm font-bold text-brand-600 transition hover:bg-brand-50 dark:hover:bg-brand-500/10">
                    <ExternalLink size={14} /> View
                  </Link>
                )}
                <button onClick={() => removeListing(l)}
                  className="flex items-center gap-1.5 rounded-lg border-2 border-red-200 px-4 py-2 text-sm font-bold text-red-600 transition hover:bg-red-50 dark:border-red-500/40 dark:text-red-400 dark:hover:bg-red-500/10">
                  <X size={14} /> Delete
                </button>
              </div>
            </div>
            <div className="border-t border-slate-100 px-5 py-4 dark:border-slate-800">
              <PhotoUpload listingId={l.id} photos={photos[l.id]} onChanged={load} />
            </div>
          </div>
        ))}
      </div>

      <ReservationInbox />
      {dialog}
    </div>
  );
}
