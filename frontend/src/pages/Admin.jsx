import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, invalidateListings } from '../api';
import { useConfirm } from '../components/ConfirmDialog';
import { Loader2, BadgeCheck, Clock } from 'lucide-react';

export default function Admin() {
  const [pending, setPending] = useState([]);
  const [stale, setStale] = useState([]);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const { confirm, dialog } = useConfirm();

  const load = () => {
    api('admin/pending.php').then(setPending).catch((e) => setError(e.message));
    api('admin/stale.php').then(setStale).catch((e) => setError(e.message));
  };
  useEffect(load, []);

  const verify = async (id) => {
    if (!(await confirm('Verify this listing? It will become publicly visible.'))) return;
    setBusyId(id);
    try {
      await api('admin/verify.php', { method: 'POST', body: { listing_id: id } });
      invalidateListings();
      load();
    } catch (e) {
      alert(e.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="py-6">
      <h1 className="font-display mb-4 text-3xl font-semibold text-lagoon-950">Admin</h1>
      {error && <p className="text-red-600">{error}</p>}

      <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-lagoon-900"><BadgeCheck size={18} className="text-lagoon-600" /> Pending listings ({pending.length})</h2>
      <div className="mb-8 space-y-3">
        {pending.length === 0 && <p className="text-sm text-slate-400">Nothing pending.</p>}
        {pending.map((l) => (
          <div key={l.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <div>
              <p className="font-semibold text-slate-800">{l.title}</p>
              <p className="text-sm text-slate-500">
                ₱{Number(l.price).toLocaleString()}/mo · {l.gender_policy} · {l.total_slots} slots · by {l.owner_name} ({l.owner_email})
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Link to={`/listing/${l.id}`} className="text-sm text-emerald-700 underline">Preview</Link>
              <button onClick={() => verify(l.id)} disabled={busyId === l.id}
                className="flex items-center gap-1.5 rounded-lg bg-lagoon-700 px-4 py-1.5 text-sm font-semibold text-white hover:bg-lagoon-800 disabled:opacity-60">
                {busyId === l.id && <Loader2 size={14} className="animate-spin" />} Verify
              </button>
            </div>
          </div>
        ))}
      </div>

      <h2 className="mb-3 mt-8 flex items-center gap-2 text-lg font-semibold text-lagoon-900"><Clock size={18} className="text-coral-600" /> Stale listings (no update in 14+ days)</h2>
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-slate-500">
              <th className="px-4 py-2">Title</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2">Owner</th>
              <th className="px-4 py-2">Last updated</th>
            </tr>
          </thead>
          <tbody>
            {stale.length === 0 && (
              <tr><td colSpan="4" className="px-4 py-4 text-center text-slate-400">No stale listings.</td></tr>
            )}
            {stale.map((l) => (
              <tr key={l.id} className="border-b border-slate-100">
                <td className="px-4 py-2 font-medium text-slate-700">{l.title}</td>
                <td className="px-4 py-2">{l.status}</td>
                <td className="px-4 py-2 text-slate-500">{l.owner_name}</td>
                <td className="px-4 py-2 text-slate-500">{new Date(l.updated_at.replace(' ', 'T')).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {dialog}
    </div>
  );
}
