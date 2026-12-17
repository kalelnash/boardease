import { useState } from 'react';
import { api } from '../api';

export default function ListingForm({ listing, onSaved }) {
  const isEdit = !!listing;
  const [form, setForm] = useState({
    title: listing?.title ?? '',
    description: listing?.description ?? '',
    price: listing?.price ?? '',
    gender_policy: listing?.gender_policy ?? 'mixed',
    lat: listing?.lat ?? '',
    lng: listing?.lng ?? '',
    total_slots: listing?.total_slots ?? '',
  });
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setMsg('');
    const body = {
      title: form.title,
      description: form.description,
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
        setForm({ title: '', description: '', price: '', gender_policy: 'mixed', lat: '', lng: '', total_slots: '' });
      }
      onSaved?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const input = 'mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm';
  const label = 'block text-sm font-medium text-slate-600';

  return (
    <form onSubmit={submit} className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={label}>Title<input required value={form.title} onChange={set('title')} className={input} /></label>
        <label className={label}>Price (₱/month)<input required type="number" min="1" step="0.01" value={form.price} onChange={set('price')} className={input} /></label>
      </div>
      <label className={label}>Description<textarea required rows={3} value={form.description} onChange={set('description')} className={input} /></label>
      <div className="grid gap-3 sm:grid-cols-4">
        <label className={label}>Gender
          <select value={form.gender_policy} onChange={set('gender_policy')} className={input}>
            <option value="female">Female</option>
            <option value="male">Male</option>
            <option value="mixed">Mixed</option>
          </select>
        </label>
        <label className={label}>Latitude<input required type="number" step="any" value={form.lat} onChange={set('lat')} className={input} /></label>
        <label className={label}>Longitude<input required type="number" step="any" value={form.lng} onChange={set('lng')} className={input} /></label>
        <label className={label}>Total slots<input required type="number" min="1" value={form.total_slots} onChange={set('total_slots')} className={input} /></label>
      </div>
      {isEdit && listing.status === 'verified' && (
        <p className="text-xs text-amber-600">Editing title, description or location will send this listing back for admin review.</p>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {msg && <p className="text-sm text-emerald-700">{msg}</p>}
      <button disabled={busy} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:bg-slate-300">
        {busy ? 'Saving…' : isEdit ? 'Save changes' : 'Create listing'}
      </button>
    </form>
  );
}
