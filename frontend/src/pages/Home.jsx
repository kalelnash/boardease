import { lazy, Suspense, useEffect, useState } from 'react';
import { api } from '../api';
import FiltersBar from '../components/FiltersBar';
import ListingCard from '../components/ListingCard';
import Reveal from '../components/Reveal';
const House3D = lazy(() => import('../components/House3D'));
import { Search, BadgeCheck, MapPin, ArrowDown, BedDouble, DoorOpen } from 'lucide-react';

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
      {/* Hero — asymmetric split */}
      <section className="relative -mx-4 mb-12 overflow-hidden bg-lagoon-950 px-4 pb-16 pt-14 sm:pb-20">
        <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-coral-500/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 right-0 h-[28rem] w-[28rem] rounded-full bg-lagoon-600/40 blur-3xl" />
        {/* dotted texture */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.15]"
          style={{ backgroundImage: 'radial-gradient(circle, #fbf8f0 1px, transparent 1px)', backgroundSize: '26px 26px' }}
        />
        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
          <Reveal>
            <p className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-coral-400/50 bg-lagoon-900 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.18em] text-coral-300">
              <MapPin size={13} /> Tupi · South Cotabato
            </p>
            <h1 className="font-display text-5xl font-extrabold leading-[0.95] tracking-tight text-white sm:text-7xl">
              Rooms that feel<br />
              like <span className="text-coral-400">home</span>,<br />
              not a rental.
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-lagoon-200">
              Every boarding house is verified by an admin — real photos,
              real prices, real neighbors. Find yours in seconds.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a href="#rooms"
                className="inline-flex items-center gap-2 rounded-2xl bg-coral-500 px-6 py-3.5 text-sm font-extrabold text-white shadow-xl shadow-coral-500/30 transition hover:-translate-y-0.5 hover:bg-coral-400">
                Browse rooms <ArrowDown size={16} />
              </a>
              <a href="/map"
                className="inline-flex items-center gap-2 rounded-2xl border border-lagoon-600 bg-lagoon-900 px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-lagoon-800">
                <MapPin size={16} className="text-coral-400" /> See the map
              </a>
            </div>
          </Reveal>
          <Reveal delay={250} className="flex justify-center lg:justify-end">
            <div className="relative">
              <div className="absolute -inset-6 rounded-full bg-coral-500/15 blur-2xl" />
              <Suspense fallback={<div className="h-64 w-64 animate-pulse rounded-full bg-lagoon-800/40 sm:h-80 sm:w-80" />}>
                <House3D />
              </Suspense>
            </div>
          </Reveal>
        </div>
        {/* stats strip */}
        <div className="relative mx-auto mt-12 grid w-full max-w-6xl grid-cols-3 gap-4 border-t border-lagoon-800 pt-8">
          {[
            { icon: DoorOpen, value: listings.length, label: 'verified homes' },
            { icon: BedDouble, value: totalSlots, label: 'open slots' },
            { icon: BadgeCheck, value: '100%', label: 'admin checked' },
          ].map(({ icon: Icon, value, label }) => (
            <div key={label} className="text-center sm:text-left">
              <Icon size={18} className="mx-auto text-coral-400 sm:mx-0" />
              <p className="font-display mt-1 text-2xl font-extrabold text-white sm:text-3xl">{value}</p>
              <p className="text-xs font-bold uppercase tracking-wider text-lagoon-300">{label}</p>
            </div>
          ))}
        </div>
      </section>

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
