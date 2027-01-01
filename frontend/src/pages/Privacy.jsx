const SECTIONS = [
  {
    title: 'What TupiStay collects',
    body: 'When you create an account we store your name, email address, password (hashed — we never see it), and role. When you list a boarding house we store the details you provide, including photos and contact information. When you make a reservation we store the listing, status, and dates you choose.',
  },
  {
    title: 'How we use it',
    body: 'Your information is used only to run the platform: showing listings to students, letting owners manage their properties, processing reservation requests, and keeping accounts secure. We do not sell your data.',
  },
  {
    title: 'What is public',
    body: 'Verified listing details — title, price, photos, address, and amenities — are visible to everyone. Contact details are shown only when the owner enables contact consent, and full contact information is revealed to students whose reservation is approved. Your email and password are never public.',
  },
  {
    title: 'Cookies & sessions',
    body: 'We use a secure session cookie to keep you logged in. It is HttpOnly and SameSite=Lax, so scripts cannot read it and it is not sent to other sites.',
  },
  {
    title: 'Your choices',
    body: 'You can remove listings, delete photos, and cancel reservations from your dashboard. To delete your account or ask what data we hold, contact us at cjoliva122@gmail.com.',
  },
  {
    title: 'Accuracy of listings',
    body: 'Listings are reviewed by an admin before going live, but details such as price and availability can change. Always confirm directly with the owner before paying or moving in.',
  },
];

export default function Privacy() {
  return (
    <section className="mx-auto max-w-3xl px-5 pb-10 pt-14">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-500">Legal</p>
      <h1 className="mt-1 text-4xl font-extrabold text-navy-900 dark:text-white">Privacy <span className="text-brand-500">Policy</span></h1>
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
