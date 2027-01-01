import { useEffect, useState } from 'react';
import { api, photoUrl } from '../api';
import ListingCard from '../components/ListingCard';
import ListingModal from '../components/ListingModal';
import Reveal from '../components/Reveal';
import HomeExtras from '../components/HomeExtras';
import AboutSection from '../components/AboutSection';
import ContactSection from '../components/ContactSection';
import SectionHeader from '../components/SectionHeader';
import Hero from '../components/Hero';
import Carousel from '../components/Carousel';
import { Link } from 'react-router-dom';
import { MapPin, Heart, BedDouble, ArrowRight, Eye } from '../components/icons';
import { useFavorites, timeAgo } from '../lib/favorites';
import { useAuth } from '../auth';
import { promptLogin } from '../lib/authPrompt';

const GENDER = { male: 'Male only', female: 'Female only', mixed: 'Mixed' };

function FeaturedCard({ listing }) {
  const { isFavorite, toggle } = useFavorites();
  const { user } = useAuth();
  const [viewId, setViewId] = useState(null);
  const fav = isFavorite(listing.id);
  const open = () => setViewId(listing.id);
  return (
    <div role="button" tabIndex={0} aria-label={`Quick view ${listing.title}`}
      onClick={open}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } }}
      data-carousel-card
      className="group relative h-[400px] w-[240px] shrink-0 cursor-pointer snap-start overflow-hidden rounded-3xl bg-navy-800 shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-2xl sm:w-[260px]">
      {listing.photo ? (
        <img src={photoUrl(listing.photo)} alt={listing.title} loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center bg-navy-800 text-sm text-slate-400">No photo yet</span>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/30 to-transparent" />
      <button type="button" aria-label="Save to favorites"
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); if (user) toggle(listing.id); else promptLogin(); }}
        className={`absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full shadow-lg backdrop-blur transition active:scale-90 ${
          fav ? 'bg-brand-500 text-white' : 'bg-white/90 text-navy-800 hover:bg-white'
        }`}>
        <Heart size={19} fill={fav ? 'currentColor' : 'none'} />
      </button>
      <div className="absolute inset-x-0 bottom-0 p-5 text-white">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
          <MapPin size={13} className="text-brand-400" /> {listing.address || 'Tupi, South Cotabato'}
          <span className="ml-auto rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold backdrop-blur">
            {GENDER[listing.gender_policy] ?? listing.gender_policy}
          </span>
        </p>
        <h3 className="mt-2 line-clamp-1 text-2xl font-extrabold">{listing.title}</h3>
        {listing.description && <p className="mt-1 line-clamp-2 text-sm text-slate-300">{listing.description}</p>}
        {listing.owner_name && (
          <p className="mt-2 flex items-center gap-2 text-xs font-semibold text-slate-300">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-500 text-[10px] font-extrabold text-white">
              {listing.owner_name.charAt(0).toUpperCase()}
            </span>
            Hosted by {listing.owner_name}
          </p>
        )}
        <div className="mt-3 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-300">
            <BedDouble size={15} className="text-brand-400" /> {listing.available}/{listing.total_slots} slots
          </span>
          <span className="text-xl font-extrabold text-brand-400">₱{Number(listing.price).toLocaleString()}<span className="text-xs font-medium text-slate-300">/mo</span></span>
        </div>
        <p className="mt-1 text-[11px] text-slate-400">Updated {timeAgo(listing.updated_at)}</p>
      </div>
      <span className="absolute bottom-4 right-4 flex h-10 w-10 translate-y-2 items-center justify-center rounded-full bg-white/90 text-navy-800 opacity-0 shadow-lg backdrop-blur transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
        <Eye size={17} />
      </span>
      {viewId && <ListingModal listingId={viewId} onClose={() => setViewId(null)} />}
    </div>
  );
}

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

  const featured = [...listings].sort((a, b) => Number(!!b.photo) - Number(!!a.photo) || b.id - a.id).slice(0, 8);
  const newest = [...listings].sort((a, b) => b.id - a.id).slice(0, 8);

  return (
    <div>
      <Hero maxPrice={maxPrice} gender={gender} onMaxPrice={setMaxPrice} onGender={setGender} />

      <div id="rooms" className="scroll-mt-6 space-y-16 px-5 py-16 lg:px-[60px]">
        {loading && <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-72" />)}</div>}
        {error && <p className="font-semibold text-red-600">{error}</p>}
        {!loading && !error && listings.length === 0 && !(debouncedPrice || gender) && (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 px-6 py-14 text-center dark:border-slate-700 dark:bg-navy-900">
            <p className="text-lg font-bold text-navy-900 dark:text-white">No rooms posted yet</p>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Boarding houses in Tupi haven't listed their rooms yet — check back soon, or be the first to
              {' '}<a href="/register" className="font-bold text-brand-600 underline">list yours</a>.
            </p>
          </div>
        )}
        {!loading && !error && listings.length === 0 && (debouncedPrice || gender) && (
          <p className="text-slate-500">No rooms match. Try a higher price or choose Anyone.</p>
        )}

        {featured.length > 0 && (
          <Reveal>
            <SectionHeader label="Handpicked for you" start="Featured" accent="rooms" count={featured.length} />
            <Carousel ariaLabel="Featured rooms">
              {featured.map((l) => <FeaturedCard key={l.id} listing={l} />)}
              <Link to="/rooms" data-carousel-card
                className="group flex h-[400px] w-[240px] shrink-0 snap-start flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-brand-300 p-6 text-center font-bold text-brand-600 transition hover:bg-brand-500 hover:text-white sm:w-[260px]">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-500/10 transition group-hover:bg-white/20">
                  <ArrowRight size={20} />
                </span>
                Explore all rooms
              </Link>
            </Carousel>
          </Reveal>
        )}

        {newest.length > 0 && (
          <section>
            <SectionHeader label="Fresh off the market" start="Newly added" accent="rooms" count={listings.length} />
            <Carousel ariaLabel="Newly added rooms">
              {newest.map((l) => (
                <div key={l.id} data-carousel-card className="w-[300px] shrink-0 snap-start sm:w-[340px]">
                  <ListingCard listing={l} previewOnly />
                </div>
              ))}
              <Link to="/rooms?sort=new" data-carousel-card
                className="group flex w-[300px] shrink-0 snap-start flex-col items-center justify-center gap-3 self-stretch rounded-2xl border-2 border-dashed border-brand-300 p-6 text-center font-bold text-brand-600 transition hover:bg-brand-500 hover:text-white sm:w-[340px]">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-500/10 transition group-hover:bg-white/20">
                  <ArrowRight size={20} />
                </span>
                View new listings
              </Link>
            </Carousel>
          </section>
        )}
      </div>
      <AboutSection id="about" />
      <HomeExtras />
      <ContactSection id="contact" />
    </div>
  );
}
