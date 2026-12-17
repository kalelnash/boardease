import { Search, Users, SlidersHorizontal } from 'lucide-react';

export default function FiltersBar({ maxPrice, gender, onMaxPrice, onGender }) {
  const input = 'mt-1.5 w-full rounded-xl border border-lagoon-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-lagoon-950 placeholder:font-medium placeholder:text-stone-400 focus:border-coral-400 focus:outline-none focus:ring-2 focus:ring-coral-200';
  return (
    <div className="relative mb-8 overflow-hidden rounded-3xl bg-lagoon-900 p-5 shadow-xl shadow-lagoon-900/20 sm:p-6">
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-coral-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 left-1/3 h-40 w-40 rounded-full bg-lagoon-500/30 blur-3xl" />
      <div className="relative flex flex-wrap items-end gap-4">
        <p className="mb-1 flex items-center gap-2 text-sm font-extrabold uppercase tracking-widest text-coral-300">
          <SlidersHorizontal size={15} /> Find your room
        </p>
        <label className="flex flex-col text-xs font-bold text-lagoon-200">
          <span className="flex items-center gap-1"><Search size={13} /> Max price (₱)</span>
          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => onMaxPrice(e.target.value)}
            placeholder="Any budget"
            className={input + ' w-36'}
          />
        </label>
        <label className="flex flex-col text-xs font-bold text-lagoon-200">
          <span className="flex items-center gap-1"><Users size={13} /> Who can stay</span>
          <select value={gender} onChange={(e) => onGender(e.target.value)} className={input}>
            <option value="">Anyone</option>
            <option value="female">Female only</option>
            <option value="male">Male only</option>
            <option value="mixed">Mixed</option>
          </select>
        </label>
        {(maxPrice || gender) && (
          <button
            onClick={() => { onMaxPrice(''); onGender(''); }}
            className="mb-1 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
          >
            Reset filters
          </button>
        )}
      </div>
    </div>
  );
}
