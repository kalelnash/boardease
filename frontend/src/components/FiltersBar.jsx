import { Search, Users } from 'lucide-react';

export default function FiltersBar({ maxPrice, gender, onMaxPrice, onGender }) {
  const input = 'mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-pine-500 focus:outline-none focus:ring-1 focus:ring-pine-500';
  return (
    <div className="mb-6 flex flex-wrap items-end gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
      <label className="flex flex-col text-sm font-medium text-stone-600">
        <span className="flex items-center gap-1.5"><Search size={14} /> Max price (₱)</span>
        <input
          type="number"
          min="0"
          value={maxPrice}
          onChange={(e) => onMaxPrice(e.target.value)}
          placeholder="Any"
          className={input + ' w-32'}
        />
      </label>
      <label className="flex flex-col text-sm font-medium text-stone-600">
        <span className="flex items-center gap-1.5"><Users size={14} /> Who can stay</span>
        <select value={gender} onChange={(e) => onGender(e.target.value)} className={input}>
          <option value="">Anyone</option>
          <option value="female">Female only</option>
          <option value="male">Male only</option>
          <option value="mixed">Mixed</option>
        </select>
      </label>
    </div>
  );
}
