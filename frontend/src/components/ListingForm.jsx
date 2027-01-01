import { useState } from 'react';
import { api } from '../api';
import LocationPicker from './LocationPicker';
import { useConfirm } from './ConfirmDialog';
import Field from './Field';
import { toast } from '../lib/toast';
import { Loader2, MapPin, AlignLeft, Save, Wallet, Clock, Phone, Mail, ThumbsUp, DoorOpen, Droplets, Zap, Wifi, Bath, CookingPot } from './icons';

const EMPTY = {
  title: '', description: '', directions: '', address: '', price: '', gender_policy: 'mixed', lat: '', lng: '', total_slots: '',
  room_type: '', deposit: '', water_included: '', electricity_included: '', wifi: '', private_cr: '', cooking_allowed: '',
  curfew_time: '', visitor_policy: '', contact_number: '', contact_consent: 0, facebook_url: '', contact_email: '',
};

const fromListing = (l) => l ? {
  title: l.title ?? '', description: l.description ?? '', directions: l.directions ?? '', address: l.address ?? '',
  price: l.price ?? '', gender_policy: l.gender_policy ?? 'mixed',
  lat: l.lat ?? '', lng: l.lng ?? '', total_slots: l.total_slots ?? '',
  room_type: l.room_type ?? '', deposit: l.deposit ?? '',
  water_included: l.water_included ?? '', electricity_included: l.electricity_included ?? '',
  wifi: l.wifi ?? '', private_cr: l.private_cr ?? '', cooking_allowed: l.cooking_allowed ?? '',
  curfew_time: l.curfew_time ? String(l.curfew_time).slice(0, 5) : '',
  visitor_policy: l.visitor_policy ?? '', contact_number: l.contact_number ?? '',
  contact_consent: l.contact_consent ? 1 : 0, facebook_url: l.facebook_url ?? '', contact_email: l.contact_email ?? '',
} : EMPTY;

const TRI = [
  ['water_included', 'Water included', Droplets],
  ['electricity_included', 'Electricity included', Zap],
  ['wifi', 'WiFi', Wifi],
  ['private_cr', 'Private CR', Bath],
  ['cooking_allowed', 'Cooking allowed', CookingPot],
];

export default function ListingForm({ listing, onSaved }) {
  const isEdit = !!listing;
  const [form, setForm] = useState(() => fromListing(listing));
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const { confirm, dialog } = useConfirm();

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const setLocation = (lat, lng) => setForm((f) => ({ ...f, lat, lng }));

  const submit = async (e) => {
    e.preventDefault();
    const ok = await confirm(isEdit
      ? `Save changes to "${form.title}"?${listing.status === 'verified' ? ' Editing listing details will send it back for review.' : ''}`
      : `Create listing "${form.title}"? It will be reviewed by an admin before going live.`,
    isEdit ? undefined : { tone: 'success' });
    if (!ok) return;
    setBusy(true);
    setError('');
    setMsg('');
    const body = {
      title: form.title,
      description: form.description,
      directions: form.directions,
      address: form.address || null,
      price: Number(form.price),
      gender_policy: form.gender_policy,
      lat: Number(form.lat),
      lng: Number(form.lng),
      total_slots: Number(form.total_slots),
      room_type: form.room_type || null,
      deposit: form.deposit === '' ? null : Number(form.deposit),
      water_included: form.water_included === '' ? null : Number(form.water_included),
      electricity_included: form.electricity_included === '' ? null : Number(form.electricity_included),
      wifi: form.wifi === '' ? null : Number(form.wifi),
      private_cr: form.private_cr === '' ? null : Number(form.private_cr),
      cooking_allowed: form.cooking_allowed === '' ? null : Number(form.cooking_allowed),
      curfew_time: form.curfew_time || null,
      visitor_policy: form.visitor_policy || null,
      contact_number: form.contact_number || null,
      contact_consent: form.contact_consent ? 1 : 0,
      facebook_url: form.facebook_url || null,
      contact_email: form.contact_email || null,
    };
    try {
      if (isEdit) {
        const res = await api('listings/update.php', { method: 'POST', body: { id: listing.id, ...body } });
        toast.success('Listing saved');
        setMsg(res.status === 'pending' && listing.status === 'verified'
          ? 'Saved — listing sent back for review.'
          : 'Saved.');
      } else {
        await api('listings/create.php', { method: 'POST', body });
        toast.success('Listing created');
        setMsg('Listing created — pending admin review.');
        setForm(EMPTY);
      }
      onSaved?.();
    } catch (err) {
      toast.error('Listing not saved');
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const sectionTitle = 'flex items-center gap-1.5 text-sm font-bold text-navy-800 dark:text-navy-100';

  return (
    <form onSubmit={submit} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-navy-900">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Boarding house name" required value={form.title} onChange={set('title')} />
        <Field label="Price (₱/month)" required type="number" min="1" step="0.01" value={form.price} onChange={set('price')} />
      </div>
      <Field as="textarea" label="About the place" icon={AlignLeft} required rows={3} value={form.description} onChange={set('description')} />
      <div>
        <Field label="Address / barangay (optional)" icon={MapPin} value={form.address} onChange={set('address')} />
        <span className="mt-1 block text-xs font-normal text-stone-400">Shown on listing cards so students know the area.</span>
      </div>
      <div>
        <Field label="How to find it (optional)" icon={MapPin} value={form.directions} onChange={set('directions')} />
        <span className="mt-1 block text-xs font-normal text-stone-400">Shown to students so they can locate the house easily.</span>
      </div>
      <div>
        <p className="text-sm font-medium text-stone-600 dark:text-slate-300">Location — click the map to drop a pin</p>
        <div className="mt-1">
          <LocationPicker lat={form.lat} lng={form.lng} onChange={setLocation} />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field as="select" label="Who can stay" value={form.gender_policy} onChange={set('gender_policy')}>
          <option value="female">Female only</option>
          <option value="male">Male only</option>
          <option value="mixed">Mixed / anyone</option>
        </Field>
        <Field label="Total slots" required type="number" min="1" value={form.total_slots} onChange={set('total_slots')} />
      </div>

      {/* Room details & rules */}
      <div className="space-y-4 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
        <p className={sectionTitle}><DoorOpen size={16} className="text-brand-500" /> Room details &amp; rules</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field as="select" label="Room type" value={form.room_type} onChange={set('room_type')}>
            <option value="">Not specified</option>
            <option value="solo">Solo room</option>
            <option value="shared">Shared room</option>
          </Field>
          <Field label="Deposit (₱, optional)" icon={Wallet} type="number" min="0" step="0.01" value={form.deposit} onChange={set('deposit')} />
          <Field label="Curfew (optional)" icon={Clock} type="time" value={form.curfew_time} onChange={set('curfew_time')} />
          <Field label="Visitor policy" value={form.visitor_policy} onChange={set('visitor_policy')} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TRI.map(([key, text, Icon]) => (
            <Field key={key} as="select" label={text} icon={Icon} value={form[key]} onChange={set(key)}>
              <option value="">—</option>
              <option value="1">Yes</option>
              <option value="0">No</option>
            </Field>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Contact number (optional)" icon={Phone} type="tel" value={form.contact_number} onChange={set('contact_number')} />
          <Field label="Show my contact number on this listing" type="checkbox" checked={!!form.contact_consent}
            onChange={(e) => setForm({ ...form, contact_consent: e.target.checked ? 1 : 0 })} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Gmail / email (optional)" icon={Mail} type="email" value={form.contact_email} onChange={set('contact_email')} />
          <Field label="Facebook profile link (optional)" icon={ThumbsUp} type="url" value={form.facebook_url} onChange={set('facebook_url')} />
        </div>
        <p className="text-xs text-stone-400">Leave a field blank or on “—” and it simply won't be shown to students.</p>
      </div>

      {isEdit && listing.status === 'verified' && (
        <p className="rounded-md bg-brand-50 px-3 py-2 text-xs text-brand-800 dark:bg-brand-500/10 dark:text-brand-200">Editing listing details will send this listing back for admin review.</p>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {msg && <p className="text-sm text-brand-600 dark:text-brand-400">{msg}</p>}
      <button disabled={busy}
        className="flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-brand-500/25 transition hover:bg-brand-600 disabled:opacity-60">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
        {busy ? 'Saving…' : isEdit ? 'Save changes' : 'Create listing'}
      </button>
      {dialog}
    </form>
  );
}
