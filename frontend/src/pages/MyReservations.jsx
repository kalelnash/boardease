import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useConfirm } from '../components/ConfirmDialog';
import { toast } from '../lib/toast';
import { Loader2, CalendarX, ArrowRight, Ticket, Phone, Mail, ThumbsUp, MapPin, User } from '../components/icons';

const STATUS_STYLE = {
  pending: 'bg-brand-50 text-brand-700 ring-1 ring-brand-200 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-500/30',
  approved: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30',
  declined: 'bg-red-50 text-red-700 ring-1 ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-500/30',
  cancelled: 'bg-slate-100 text-slate-500 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:ring-slate-700',
};

export default function MyReservations() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const { confirm, dialog } = useConfirm();

  const load = () => {
    api('reservations/mine.php').then(setItems).catch((e) => setError(e.message)).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const cancel = async (id) => {
    if (!(await confirm('Cancel this reservation? The slot will be released if it was approved.'))) return;
    setBusyId(id);
    try {
      await api('reservations/cancel.php', { method: 'POST', body: { reservation_id: id } });
      toast.success('Reservation cancelled');
      load();
    } catch (e) {
      toast.error(e.message || 'Cancel failed');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="px-5 pb-16 lg:px-[60px]">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-500">Student</p>
        <h1 className="mt-1 text-4xl font-extrabold tracking-tight text-navy-900 dark:text-white">
          My <span className="text-brand-500">reservations</span>
        </h1>
        <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
          Track your room requests — pending ones need owner approval.
        </p>
      </div>
      {loading && <p className="py-10 text-center text-slate-500">Loading your reservations…</p>}
      {error && <p className="py-6 text-center font-semibold text-red-600">{error}</p>}
      {!loading && !error && items.length === 0 && (
        <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center dark:border-slate-700 dark:bg-navy-900">
          <CalendarX size={44} className="mx-auto mb-4 text-slate-300 dark:text-slate-600" />
          <p className="text-lg font-bold text-navy-900 dark:text-white">No reservations yet</p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Found a room you like? Send a reservation request.</p>
          <Link to="/"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-600">
            Browse listings <ArrowRight size={16} />
          </Link>
        </div>
      )}
      <div className="space-y-4">
        {items.map((r) => (
          <div key={r.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-700 dark:bg-navy-900">
            <div className="flex min-w-0 items-center gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-500/10 text-brand-500">
                <Ticket size={20} />
              </span>
              <div className="min-w-0">
                <Link to={`/listing/${r.listing_id}`} className="block truncate font-extrabold text-navy-900 hover:text-brand-600 dark:text-white">
                  {r.title}
                </Link>
                <p className="mt-0.5 text-sm font-semibold text-slate-500 dark:text-slate-400">
                  <span className="font-extrabold text-brand-600">₱{Number(r.price).toLocaleString()}</span>/mo
                  {' · '}requested {new Date(r.created_at.replace(' ', 'T')).toLocaleDateString()}
                </p>
                {(r.move_in_date || r.duration_months) && (
                  <p className="mt-0.5 text-xs font-semibold text-slate-400 dark:text-slate-500">
                    {r.move_in_date && <>Move-in: <span className="text-slate-600 dark:text-slate-300">{new Date(r.move_in_date + 'T00:00:00').toLocaleDateString()}</span></>}
                    {r.move_in_date && r.duration_months ? ' · ' : ''}
                    {r.duration_months && <>{r.duration_months} month{Number(r.duration_months) > 1 ? 's' : ''}</>}
                  </p>
                )}
                {r.status === 'approved' && (r.owner_name || r.contact_number || r.contact_email || r.facebook_url || r.address) && (
                  <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 dark:border-emerald-500/30 dark:bg-emerald-500/10">
                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                      <User size={12} /> Approved — contact {r.owner_name || 'the owner'}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm font-semibold">
                      {r.contact_number && (
                        <a href={`tel:${r.contact_number}`} className="flex items-center gap-1.5 text-brand-600 hover:underline dark:text-brand-400">
                          <Phone size={14} /> {r.contact_number}
                        </a>
                      )}
                      {r.contact_email && (
                        <a href={`mailto:${r.contact_email}`} className="flex items-center gap-1.5 text-brand-600 hover:underline dark:text-brand-400">
                          <Mail size={14} /> {r.contact_email}
                        </a>
                      )}
                      {r.facebook_url && (
                        <a href={r.facebook_url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-brand-600 hover:underline dark:text-brand-400">
                          <ThumbsUp size={14} /> Facebook
                        </a>
                      )}
                      {r.address && (
                        <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                          <MapPin size={14} /> {r.address}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className={`rounded-full px-3.5 py-1.5 text-sm font-bold capitalize ${STATUS_STYLE[r.status] ?? 'bg-slate-100 text-slate-500 dark:bg-slate-800'}`}>{r.status}</span>
              {(r.status === 'pending' || r.status === 'approved') && (
                <button onClick={() => cancel(r.id)} disabled={busyId === r.id}
                  className="flex items-center gap-1.5 rounded-lg border-2 border-red-200 bg-white px-4 py-2 text-sm font-bold text-red-600 transition hover:bg-red-50 active:scale-95 disabled:opacity-60 dark:border-red-500/40 dark:bg-navy-900 dark:text-red-400 dark:hover:bg-red-500/10">
                  {busyId === r.id && <Loader2 size={14} className="animate-spin" />} Cancel
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      {dialog}
    </div>
  );
}
