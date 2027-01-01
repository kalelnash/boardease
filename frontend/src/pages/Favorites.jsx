import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getListings } from '../api';
import { useFavorites } from '../lib/favorites';
import ListingCard from '../components/ListingCard';
import Reveal from '../components/Reveal';
import { Heart, ArrowRight } from '../components/icons';

export default function Favorites() {
  const { favorites } = useFavorites();
  const [all, setAll] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { getListings().then(setAll).catch((e) => setError(e.message)); }, []);

  const items = (all || []).filter((l) => favorites.includes(Number(l.id)));

  return (
    <div className="px-5 pb-16 lg:px-[60px]">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-500">Saved homes</p>
        <h1 className="mt-1 text-4xl font-extrabold tracking-tight text-navy-900 dark:text-white">
          Your <span className="text-brand-500">favorites</span>
        </h1>
        <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
          {all ? `${items.length} saved ${items.length === 1 ? 'listing' : 'listings'}` : 'Loading…'}
        </p>
      </div>
      {error && <p className="py-6 text-center font-semibold text-red-600">{error}</p>}
      {all && items.length === 0 && (
        <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center dark:border-slate-700 dark:bg-navy-900">
          <Heart size={44} className="mx-auto mb-4 text-slate-300 dark:text-slate-600" />
          <p className="text-lg font-bold text-navy-900 dark:text-white">No favorites yet</p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Tap the heart on any listing to save it here{favorites.length ? '' : ' — favorites sync to your account when you log in'}.</p>
          <Link to="/rooms"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-600">
            Browse rooms <ArrowRight size={16} />
          </Link>
        </div>
      )}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((l, i) => <Reveal key={l.id} delay={(i % 4) * 90}><ListingCard listing={l} /></Reveal>)}
      </div>
    </div>
  );
}
