import { useEffect, useState } from 'react';
import { api } from '../api';
import FiltersBar from '../components/FiltersBar';
import ListingCard from '../components/ListingCard';
import Reveal from '../components/Reveal';
import Cube3D from '../components/Cube3D';
import { Search, ShieldCheck, MapPin, ArrowDown } from 'lucide-react';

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
      <section className="relative -mx-4 mb-10 overflow-hidden bg-pine-950 px-4 py-14 sm:py-16">
        <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-pine-700/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-16 h-96 w-96 rounded-full bg-honey-500/20 blur-3xl" />
        <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center gap-8 sm:flex-row sm:justify-between">
          <Reveal className="max-w-xl text-center sm:text-left">
            <p className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-honey-500/40 bg-pine-900 px-3.5 py-1.5 text-xs font-bold tracking-wide text-honey-300">
              <MapPin size={13} /> Tupi, South Cotabato
            </p>
            <h1 className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-6xl">
              Your next<br />
              <span className="text-honey-400">home</span> is<br />
              one tap away
            </h1>
            <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-pine-200 sm:mx-0">
              Verified boarding houses — real photos, real prices, real rooms.
              Reserve in one tap, no endless tricycle rides to check.
            </p>
            <a href="#listings"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-honey-400 px-6 py-3 text-sm font-extrabold text-pine-950 shadow-lg shadow-honey-500/25 transition hover:-translate-y-0.5 hover:bg-honey-300">
              Browse homes <ArrowDown size={16} />
            </a>
          </Reveal>
          <Reveal delay={200} className="shrink-0">
            <Cube3D size={110} />
          </Reveal>
        </div>
      </section>

      <div id="listings">
        <Reveal>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-pine-950">Available rooms</h2>
              <p className="text-sm text-stone-500">
                {loading ? 'Checking what is available…' : `${listings.length} propert${listings.length === 1 ? 'y' : 'ies'} · ${totalSlots} slots open right now`}
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-pine-700">
              <ShieldCheck size={14} /> Admin-verified listings only
            </div>
          </div>
        </Reveal>

        <Reveal>
          <FiltersBar maxPrice={maxPrice} gender={gender} onMaxPrice={setMaxPrice} onGender={setGender} />
        </Reveal>

        {loading && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="animate-pulse overflow-hidden rounded-xl border border-stone-200 bg-white">
                <div className="aspect-[4/3] bg-stone-200" />
                <div className="space-y-2 p-4">
                  <div className="h-4 w-2/3 rounded bg-stone-200" />
                  <div className="h-3 w-1/3 rounded bg-stone-200" />
                </div>
              </div>
            ))}
          </div>
        )}
        {error && <p className="py-8 text-center text-red-600">{error}</p>}
        {!loading && !error && listings.length === 0 && (
          <div className="py-14 text-center">
            <Search size={40} className="mx-auto mb-3 text-stone-300" />
            <p className="font-medium text-stone-600">No rooms match those filters.</p>
            <p className="mt-1 text-sm text-stone-400">Try raising the max price or clearing the gender filter.</p>
          </div>
        )}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((l, i) => (
            <Reveal key={l.id} delay={Math.min(i, 5) * 60}>
              <ListingCard listing={l} />
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}
