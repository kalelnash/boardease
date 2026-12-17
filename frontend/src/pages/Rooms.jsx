import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getListings } from '../api';
import ListingCard from '../components/ListingCard';
import Reveal from '../components/Reveal';

const input = 'rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-navy-900 outline-none focus:border-brand-500';

export default function Rooms() {
  const [params] = useSearchParams();
  const [all, setAll] = useState(null);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [max, setMax] = useState('');
  const [gender, setGender] = useState('');
  const [open, setOpen] = useState(false);
  const [sort, setSort] = useState(params.get('sort') || 'new');

  useEffect(() => { getListings().then(setAll).catch((e) => setError(e.message)); }, []);

  const shown = (all || [])
    .filter((l) => l.title.toLowerCase().includes(q.toLowerCase()))
    .filter((l) => !max || Number(l.price) <= Number(max))
    .filter((l) => !gender || l.gender_policy === gender)
    .filter((l) => !open || Number(l.available) > 0)
    .sort((a, b) => (sort === 'new' ? b.id - a.id : sort === 'low' ? a.price - b.price : b.price - a.price));

  return (
    <div className="px-5 py-10 lg:px-[60px]">
      <h1 className="text-4xl font-extrabold text-navy-900 dark:text-white">All <span className="text-brand-500">rooms</span></h1>
      <p className="mt-1 text-slate-500">{all ? `${shown.length} listings` : 'Loading…'}</p>
      <div className="my-6 flex flex-wrap items-center gap-3">
        <input className={input} placeholder="Search by name" value={q} onChange={(e) => setQ(e.target.value)} />
        <input className={input} type="number" min="0" placeholder="Max price" value={max} onChange={(e) => setMax(e.target.value)} />
        <select className={input} value={gender} onChange={(e) => setGender(e.target.value)}>
          <option value="">Anyone</option><option value="male">Male</option><option value="female">Female</option><option value="mixed">Mixed</option>
        </select>
        <select className={input} value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="new">Newest</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option>
        </select>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={open} onChange={(e) => setOpen(e.target.checked)} /> With open slots</label>
      </div>
      {error && <p className="text-red-600">{error}</p>}
      {all && shown.length === 0 && <p className="text-slate-500">No rooms match. Clear a filter to see more.</p>}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {shown.map((l, i) => <Reveal key={l.id} delay={(i % 4) * 90}><ListingCard listing={l} /></Reveal>)}
      </div>
    </div>
  );
}
