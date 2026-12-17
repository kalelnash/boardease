import { useEffect, useState } from 'react';
import { api } from '../api';
import ListingCard from '../components/ListingCard';
import Reveal from '../components/Reveal';
import HomeExtras from '../components/HomeExtras';
import Hero from '../components/Hero';
import { Link } from 'react-router-dom';
import { photoUrl } from '../api';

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

  const newest = [...listings].sort((a, b) => b.id - a.id).slice(0, 5);
  const heading = 'mb-5 text-3xl font-extrabold text-navy-900 dark:text-white';

  return (
    <div>
      <Hero maxPrice={maxPrice} gender={gender} onMaxPrice={setMaxPrice} onGender={setGender} />

      <div id="rooms" className="scroll-mt-6 space-y-16 px-5 py-16 lg:px-[60px]">
        {loading && <p className="animate-pulse text-slate-500">Loading rooms…</p>}
        {error && <p className="font-semibold text-red-600">{error}</p>}
        {!loading && !error && listings.length === 0 && (
          <p className="text-slate-500">No rooms match. Try a higher price or choose Anyone.</p>
        )}

        {listings.length > 0 && (
          <Reveal>
            <h2 className={heading}>Browse <span className="text-brand-500">rooms</span></h2>
            <div className="flex snap-x gap-4 overflow-x-auto pb-3">
              {listings.map((l) => (
                <Link key={l.id} to={`/listing/${l.id}`} className="group relative h-96 w-64 shrink-0 snap-start overflow-hidden rounded-2xl bg-navy-700">
                  {l.photo && <img src={photoUrl(l.photo)} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />}
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-4 pt-20 font-bold text-white">{l.title}</span>
                </Link>
              ))}
            </div>
          </Reveal>
        )}

        {newest.length > 0 && (
          <section>
            <h2 className={heading}>Newly <span className="text-brand-500">added</span></h2>
            <div className="flex snap-x gap-6 overflow-x-auto pb-4">
              {newest.map((l, i) => (
                <Reveal key={l.id} delay={i * 90} className="w-72 shrink-0 snap-start">
                  <ListingCard listing={l} />
                </Reveal>
              ))}
            </div>
          </section>
        )}
      </div>
      <HomeExtras />
    </div>
  );
}
