export default function PageFallback() {
  return (
    <div className="px-5 py-10 lg:px-[60px]" aria-busy="true">
      <div className="skeleton h-9 w-64" />
      <div className="skeleton mt-3 h-4 w-40" />
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-72" />)}
      </div>
    </div>
  );
}
