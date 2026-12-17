import { useEffect, useState } from 'react';
import { api } from '../api';
import FiltersBar from '../components/FiltersBar';
import ListingCard from '../components/ListingCard';

export default function Home() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [gender, setGender] = useState('');
  const [debouncedPrice, setDebouncedPrice] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setDebouncedPrice(maxPrice), 300);
    return () => clearTimeout(t);
  }, [maxPrice]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const params = new URLSearchParams();
    if (debouncedPrice) params.set('max_price', debouncedPrice);
    if (gender) params.set('gender', gender);
    api('listings/list.php' + (params.size ? '?' + params : ''))
      .then((data) => { if (!cancelled) setListings(data); })
      .catch((e) => { if (!cancelled) setError(e.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [debouncedPrice, gender]);

  return (
    <div className="py-6">
      <h1 className="mb-4 text-2xl font-bold text-slate-800">Find a boarding house</h1>
      <FiltersBar maxPrice={maxPrice} gender={gender} onMaxPrice={setMaxPrice} onGender={setGender} />
      {loading && <p className="py-8 text-center text-slate-500">Loading listings…</p>}
      {error && <p className="py-8 text-center text-red-600">{error}</p>}
      {!loading && !error && listings.length === 0 && (
        <p className="py-8 text-center text-slate-500">No listings match your filters.</p>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {listings.map((l) => <ListingCard key={l.id} listing={l} />)}
      </div>
    </div>
  );
}
