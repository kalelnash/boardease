import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, photoUrl } from '../api';
import { useAuth } from '../auth';
import { useFavorites } from '../lib/favorites';
import ListingModal from './ListingModal';
import { Search, Loader2, Heart, BadgeCheck, MapPin, BedDouble, Wallet, Users, Mars, Venus, VenusAndMars } from './icons';

const GENDER = { male: 'Male only', female: 'Female only', mixed: 'Mixed' };
const GENDER_ICON = { male: Mars, female: Venus, mixed: VenusAndMars };
const ROOM_TYPE = { solo: 'Solo room', shared: 'Shared room' };

function SuggestionCard({ l, active, onHover, onView }) {
  const { user } = useAuth();
  const { isFavorite, toggle } = useFavorites();
  const fav = isFavorite(l.id);
  const GI = GENDER_ICON[l.gender_policy];
  return (
    <div
      role="option"
      aria-selected={active}
      onMouseEnter={onHover}
      onClick={() => onView(l.id)}
      className={`flex cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2.5 transition ${active ? 'bg-brand-50 dark:bg-brand-500/10' : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'}`}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {l.photo ? (
          <img src={photoUrl(l.photo)} alt="" loading="lazy" className="h-14 w-20 shrink-0 rounded-lg object-cover" />
        ) : (
          <span className="flex h-14 w-20 shrink-0 items-center justify-center rounded-lg bg-navy-100 text-[10px] font-bold text-navy-400 dark:bg-navy-800">No photo</span>
        )}
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5">
            <span className="truncate text-sm font-extrabold text-navy-900 dark:text-white">{l.title}</span>
            <span className="flex shrink-0 items-center gap-0.5 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30">
              <BadgeCheck size={10} /> Verified
            </span>
          </span>
          <span className="mt-0.5 flex items-center gap-1 truncate text-xs font-medium text-slate-500 dark:text-slate-400">
            <MapPin size={11} className="shrink-0" /> {l.address || 'Tupi, South Cotabato'}
          </span>
          <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            <span className="font-extrabold text-brand-600 dark:text-brand-400">₱{Number(l.price).toLocaleString()}<span className="font-medium text-slate-400">/mo</span></span>
            <span className="flex items-center gap-1"><BedDouble size={11} /> {l.available}/{l.total_slots} slots</span>
            {l.room_type && <span>{ROOM_TYPE[l.room_type] ?? l.room_type}</span>}
            <span className="flex items-center gap-1">{GI && <GI size={11} />} {GENDER[l.gender_policy] ?? l.gender_policy}</span>
          </span>
        </span>
        <span className="shrink-0 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-navy-700 transition group-hover:border-brand-500 group-hover:text-brand-600 dark:border-slate-600 dark:text-slate-200">
          View details
        </span>
      </div>
      {user?.role === 'student' && (
        <button
          type="button"
          aria-label={fav ? 'Remove from favorites' : 'Save to favorites'}
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(l.id); }}
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition active:scale-90 ${
            fav ? 'bg-brand-500 text-white' : 'bg-slate-100 text-navy-700 hover:bg-brand-500 hover:text-white dark:bg-slate-800 dark:text-slate-200'
          }`}
        >
          <Heart size={14} fill={fav ? 'currentColor' : 'none'} />
        </button>
      )}
    </div>
  );
}

export default function HeroSearch({ maxPrice, gender, onMaxPrice, onGender }) {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [state, setState] = useState('idle'); // idle | loading | done | error
  const [active, setActive] = useState(-1);
  const [viewId, setViewId] = useState(null);
  const boxRef = useRef(null);
  const seqRef = useRef(0);
  const debounceRef = useRef(null);

  const fetchSuggestions = (query, immediate = false) => {
    const seq = ++seqRef.current;
    const run = () => {
      const params = new URLSearchParams({ limit: query ? '8' : '4' });
      if (query) params.set('q', query);
      if (maxPrice) params.set('max_price', maxPrice);
      if (gender) params.set('gender', gender);
      setState('loading');
      api('listings/search.php?' + params)
        .then((data) => { if (seq === seqRef.current) { setItems(data); setState('done'); setActive(-1); } })
        .catch(() => { if (seq === seqRef.current) setState('error'); });
    };
    if (immediate) run();
    else {
      clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(run, 300);
    }
  };

  const show = () => {
    setOpen(true);
    if (state === 'idle') fetchSuggestions(q.trim(), true);
  };

  const onQuery = (e) => {
    const v = e.target.value;
    setQ(v);
    setOpen(true);
    fetchSuggestions(v.trim());
  };

  // Close on outside click
  useEffect(() => {
    const onDown = (e) => { if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  // Re-fetch when filters change while dropdown is open
  useEffect(() => {
    if (open) fetchSuggestions(q.trim());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [maxPrice, gender]);

  const goRooms = () => {
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (maxPrice) params.set('max_price', maxPrice);
    if (gender) params.set('gender', gender);
    navigate('/rooms' + (params.size ? '?' + params : ''));
    setOpen(false);
  };

  const onKey = (e) => {
    if (!open || !items.length) {
      if (e.key === 'Enter') { e.preventDefault(); goRooms(); }
      return;
    }
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => (i + 1) % items.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => (i - 1 + items.length) % items.length); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      if (active >= 0 && items[active]) { setViewId(items[active].id); setOpen(false); }
      else goRooms();
      setOpen(false);
    } else if (e.key === 'Escape') setOpen(false);
  };

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); goRooms(); }}
      className="rise w-full max-w-4xl"
      style={{ animationDelay: '.55s' }}
    >
      <div ref={boxRef} className="relative">
        <div className="search-glow flex items-center gap-2.5 rounded-full border border-brand-300/60 bg-white p-2.5 pl-6 shadow-2xl dark:border-brand-500/40 dark:bg-navy-900">
          <input
            value={q}
            onChange={onQuery}
            onFocus={show}
            onKeyDown={onKey}
            placeholder="Try: solo room near SEAIT under 1,500"
            aria-label="Search boarding houses"
            aria-expanded={open}
            role="combobox"
            aria-controls="hero-suggestions"
            className="min-w-0 flex-1 bg-transparent py-1 text-base font-semibold text-navy-900 outline-none placeholder:font-medium placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500 sm:text-lg"
          />
          {/* Max price */}
          <label className="flex shrink-0 items-center gap-1.5 rounded-full bg-brand-50 px-3 py-2 sm:px-4 sm:py-2.5 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
            <Wallet size={17} weight="bold" />
            <span className="hidden text-[11px] font-bold uppercase tracking-wide text-brand-500/70 sm:inline">Max</span>
            <input type="number" min="0" value={maxPrice} onChange={(e) => onMaxPrice(e.target.value)}
              placeholder="₱/mo" aria-label="Max price per month"
              className="w-14 bg-transparent text-sm font-extrabold text-navy-900 outline-none dark:text-white sm:w-16" />
          </label>
          {/* Who can stay */}
          <label className="flex shrink-0 items-center gap-1.5 rounded-full bg-brand-50 px-3 py-2 sm:px-4 sm:py-2.5 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
            <Users size={17} weight="bold" />
            <select value={gender} onChange={(e) => onGender(e.target.value)} aria-label="Who can stay"
              className="bg-transparent text-sm font-extrabold text-navy-900 outline-none dark:text-white">
              <option value="">Anyone</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="mixed">Mixed</option>
            </select>
          </label>
          <button
            type="submit"
            aria-label="Search"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-600 active:scale-95 sm:h-14 sm:w-14"
          >
            <Search size={22} weight="bold" />
          </button>
        </div>

        {/* Suggestions */}
        {open && (
          <div
            id="hero-suggestions"
            role="listbox"
            className="absolute inset-x-0 top-full z-50 mt-2 max-h-[26rem] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl dark:border-slate-700 dark:bg-navy-900"
          >
            {state === 'loading' && (
              <p className="flex items-center justify-center gap-2 px-4 py-8 text-sm font-semibold text-slate-500">
                <Loader2 size={16} className="animate-spin" /> Searching…
              </p>
            )}
            {state === 'error' && (
              <p className="px-4 py-8 text-center text-sm font-semibold text-red-600">Search failed — try again.</p>
            )}
            {state === 'done' && items.length === 0 && (
              <p className="px-4 py-8 text-center text-sm font-semibold text-slate-500 dark:text-slate-400">
                No boarding house found{q.trim() ? ` for “${q.trim()}”` : ''}.
              </p>
            )}
            {state === 'done' && items.length > 0 && (
              <>
                <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                  {q.trim() ? 'Suggestions' : 'Newest boarding houses'}
                </p>
                {items.map((l, i) => (
                  <SuggestionCard key={l.id} l={l} active={i === active} onHover={() => setActive(i)} onView={(id) => { setViewId(id); setOpen(false); }} />
                ))}
                <button type="button" onClick={goRooms}
                  className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold text-brand-600 transition hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-500/10">
                  See all results <Search size={12} />
                </button>
              </>
            )}
          </div>
        )}
      </div>
      {viewId && <ListingModal listingId={viewId} onClose={() => setViewId(null)} />}
    </form>
  );
}
