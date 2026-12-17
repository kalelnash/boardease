export default function SectionHeader({ label, start, accent, count }) {
  return (
    <div className="mb-5">
      <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-brand-500">
        <span className="h-0.5 w-8 bg-brand-500" /> {label}
      </p>
      <h2 className="mt-1 text-3xl font-extrabold text-navy-900 dark:text-white sm:text-4xl">{start} <span className="text-brand-500">{accent}</span></h2>
      <p className="text-sm text-slate-500">{count} {count === 1 ? 'listing' : 'listings'}</p>
    </div>
  );
}
