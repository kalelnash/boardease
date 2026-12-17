import { useState } from 'react';
import { api } from '../api';
import LocationPicker from './LocationPicker';
import { useConfirm } from './ConfirmDialog';
import { Loader2, MapPin, AlignLeft, Save } from 'lucide-react';

const EMPTY = { title: '', description: '', directions: '', price: '', gender_policy: 'mixed', lat: '', lng: '', total_slots: '' };

export default function ListingForm({ listing, onSaved }) {
  const isEdit = !!listing;
  const [form, setForm] = useState({
    title: listing?.title ?? '',
    description: listing?.description ?? '',
    directions: listing?.directions ?? '',
    price: listing?.price ?? '',
    gender_policy: listing?.gender_policy ?? 'mixed',
    lat: listing?.lat ?? '',
    lng: listing?.lng ?? '',
    total_slots: listing?.total_slots ?? '',
  });
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const { confirm, dialog } = useConfirm();

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const setLocation = (lat, lng) => setForm((f) => ({ ...f, lat, lng }));

  const submit = async (e) => {
    e.preventDefault();
    const ok = await confirm(isEdit
      ? `Save changes to "${form.title}"?${listing.status === 'verified' ? ' Editing location details will send it back for review.' : ''}`
      : `Create listing "${form.title}"? It will be reviewed by an admin before going live.`);
    if (!ok) return;
    setBusy(true);
    setError('');
    setMsg('');
    const body = {
      title: form.title,
      description: form.description,
      directions: form.directions,
      price: Number(form.price),
      gender_policy: form.gender_policy,
      lat: Number(form.lat),
      lng: Number(form.lng),
      total_slots: Number(form.total_slots),
    };
    try {
      if (isEdit) {
        const res = await api('listings/update.php', { method: 'POST', body: { id: listing.id, ...body } });
        setMsg(res.status === 'pending' && listing.status === 'verified'
          ? 'Saved — listing sent back for review.'
          : 'Saved.');
      } else {
        await api('listings/create.php', { method: 'POST', body });
        setMsg('Listing created — pending admin review.');
        setForm(EMPTY);
      }
      onSaved?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const input = 'mt-1 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm focus:border-lagoon-500 focus:outline-none focus:ring-1 focus:ring-lagoon-500';
  const label = 'block text-sm font-medium text-stone-600';

  return (
    <form onSubmit={submit} className="space-y-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={label}>Boarding house name<input required value={form.title} onChange={set('title')} className={input} placeholder="e.g. Maria's Bedspace" /></label>
        <label className={label}>Price (₱/month)<input required type="number" min="1" step="0.01" value={form.price} onChange={set('price')} className={input} placeholder="2500" /></label>
      </div>
      <label className={label}>
        <span className="flex items-center gap-1.5"><AlignLeft size={14} /> About the place</span>
        <textarea required rows={3} value={form.description} onChange={set('description')} className={input}
          placeholder="Quiet room, fast wifi, 24/7 water and electricity…" />
      </label>
      <label className={label}>
        <span className="flex items-center gap-1.5"><MapPin size={14} /> How to find it (optional)</span>
        <input value={form.directions} onChange={set('directions')} className={input}
          placeholder="e.g. In front of CHED Tupi, second floor, yellow gate" />
        <span className="mt-0.5 block text-xs font-normal text-stone-400">Shown to students so they can locate the house easily.</span>
      </label>
      <div>
        <p className={label}>Location — click the map to drop a pin</p>
        <div className="mt-1">
          <LocationPicker lat={form.lat} lng={form.lng} onChange={setLocation} />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={label}>Who can stay
          <select value={form.gender_policy} onChange={set('gender_policy')} className={input}>
            <option value="female">Female only</option>
            <option value="male">Male only</option>
            <option value="mixed">Mixed / anyone</option>
          </select>
        </label>
        <label className={label}>Total slots<input required type="number" min="1" value={form.total_slots} onChange={set('total_slots')} className={input} placeholder="e.g. 8" /></label>
      </div>
      {isEdit && listing.status === 'verified' && (
        <p className="rounded-md bg-coral-50 px-3 py-2 text-xs text-coral-800">Editing the name, description, directions or location will send this listing back for admin review.</p>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {msg && <p className="text-sm text-lagoon-700">{msg}</p>}
      <button disabled={busy}
        className="flex items-center gap-2 rounded-lg bg-lagoon-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-lagoon-800 disabled:opacity-60">
        {busy && <Loader2 size={16} className="animate-spin" />}
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
        {busy ? 'Saving…' : isEdit ? 'Save changes' : 'Create listing'}
      </button>
      {dialog}
    </form>
  );
}
