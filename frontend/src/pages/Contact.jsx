// Fill in your real details. Empty ones show as a blank line.
const CONTACTS = [['Email', 'cjoliva122@gmail.com'], ['Phone', '09632308191'], ['Facebook page', 'Carl Jave']];

export default function Contact() {
  return (
    <section className="mx-auto max-w-3xl px-5 py-20">
      <h1 className="rise text-4xl font-extrabold text-navy-900 dark:text-white">Contact <span className="text-brand-500">us</span></h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {CONTACTS.map(([label, value], i) => (
          <div key={label} className="rise rounded-2xl border border-slate-200 p-5 dark:border-slate-700" style={{ animationDelay: `${i * 0.12}s` }}>
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-1 break-words font-bold">{value || '__________'}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
