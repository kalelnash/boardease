const SECTIONS = [
  {
    title: 'Using TupiStay',
    body: 'TupiStay connects students looking for boarding houses in Tupi, South Cotabato with verified property owners. You must provide accurate information when registering and keep your account credentials confidential.',
  },
  {
    title: 'For students',
    body: 'Reservation requests are subject to owner approval — a request does not guarantee a slot until the owner approves it. Prices and availability are set by owners and may change. Always inspect a property and agree on terms directly with the owner before paying.',
  },
  {
    title: 'For owners',
    body: 'You are responsible for the accuracy of your listings, maintaining correct slot counts, and honoring approved reservations. Listings may be rejected or removed by the admin if they are misleading, duplicated, or violate these terms. Do not list properties you do not own or manage.',
  },
  {
    title: 'Prohibited use',
    body: 'Do not post false, offensive, or fraudulent content; scrape or overload the service; attempt to access other users\' accounts; or use the platform for anything unlawful.',
  },
  {
    title: 'No guarantee',
    body: 'TupiStay is a directory and communication platform. We review listings before they go live but do not inspect properties, verify owners in person, or guarantee transactions. Disputes between students and owners are between those parties.',
  },
  {
    title: 'Changes & contact',
    body: 'We may update these terms as the service evolves; the latest version is always on this page. Questions? Reach us at cjoliva122@gmail.com.',
  },
];

export default function Terms() {
  return (
    <section className="mx-auto max-w-3xl px-5 pb-10 pt-14">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-500">Legal</p>
      <h1 className="mt-1 text-4xl font-extrabold text-navy-900 dark:text-white">Terms &amp; <span className="text-brand-500">Conditions</span></h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Last updated: {new Date().getFullYear()}</p>
      <div className="mt-8 space-y-6">
        {SECTIONS.map((s) => (
          <div key={s.title} className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-navy-900">
            <h2 className="font-bold text-navy-900 dark:text-white">{s.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{s.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
