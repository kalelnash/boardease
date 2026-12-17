import { useEffect, useState } from 'react';
import { api } from '../api';
import FiltersBar from '../components/FiltersBar';
import ListingCard from '../components/ListingCard';
import Reveal from '../components/Reveal';
import Hero from '../components/Hero';
import { Search } from 'lucide-react';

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

  const totalSlots = listings.reduce((sum, l) => sum + Number(l.available ?? 0), 0);

  return (
    <div>
      {/* Hero */}
      <Hero maxPrice={maxPrice} gender={gender} onMaxPrice={setMaxPrice} onGender={setGender} />

      {/* Rooms */}
      <div id="rooms" className="scroll-mt-20">
        <Reveal>
          <div className="mb-2 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-coral-600">Available now</p>
              <h2 className="font-display mt-1 text-4xl font-extrabold tracking-tight text-lagoon-950">Rooms for rent</h2>
            </div>
            <p className="rounded-full bg-lagoon-100 px-4 py-1.5 text-sm font-bold text-lagoon-800">
              {loading ? '…' : `${listings.length} homes · ${totalSlots} slots open`}
            </p>
          </div>
        </Reveal>

        <Reveal delay={60}>
          <FiltersBar maxPrice={maxPrice} gender={gender} onMaxPrice={setMaxPrice} onGender={setGender} />
        </Reveal>

        {loading && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="animate-pulse overflow-hidden rounded-3xl border border-lagoon-100 bg-cream">
                <div className="aspect-[4/3] bg-lagoon-100" />
                <div className="space-y-2 p-4">
                  <div className="h-4 w-2/3 rounded bg-lagoon-100" />
                  <div className="h-3 w-1/3 rounded bg-lagoon-100" />
                </div>
              </div>
            ))}
          </div>
        )}
        {error && <p className="py-8 text-center font-semibold text-red-600">{error}</p>}
        {!loading && !error && listings.length === 0 && (
          <div className="rounded-3xl border border-dashed border-lagoon-300 bg-cream/60 py-16 text-center">
            <Search size={44} className="mx-auto mb-4 text-lagoon-300" />
            <p className="font-display text-xl font-bold text-lagoon-900">No rooms match those filters</p>
            <p className="mt-1 text-sm font-medium text-stone-500">Try raising the max price or clearing the gender filter.</p>
          </div>
        )}
        {/* bento-ish grid: first card featured wide on lg */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((l, i) => (
            <Reveal key={l.id} delay={Math.min(i, 5) * 60} className={i === 0 ? 'sm:col-span-2 lg:col-span-2' : ''}>
              <ListingCard listing={l} featured={i === 0} />
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}
