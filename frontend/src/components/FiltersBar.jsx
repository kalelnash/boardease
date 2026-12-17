export default function FiltersBar({ maxPrice, gender, onMaxPrice, onGender }) {
  return (
    <div className="mb-6 flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <label className="flex flex-col text-sm font-medium text-slate-600">
        Max price (₱)
        <input
          type="number"
          min="0"
          value={maxPrice}
          onChange={(e) => onMaxPrice(e.target.value)}
          placeholder="Any"
          className="mt-1 w-32 rounded-md border border-slate-300 px-3 py-1.5 text-sm"
        />
      </label>
      <label className="flex flex-col text-sm font-medium text-slate-600">
        Gender policy
        <select
          value={gender}
          onChange={(e) => onGender(e.target.value)}
          className="mt-1 rounded-md border border-slate-300 px-3 py-1.5 text-sm"
        >
          <option value="">Any</option>
          <option value="female">Female</option>
          <option value="male">Male</option>
          <option value="mixed">Mixed</option>
        </select>
      </label>
    </div>
  );
}
