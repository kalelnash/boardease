import { Certificate, MapPinArea, UsersThree, Buildings } from './icons';

const POINTS = [
  [Certificate, 'Admin-verified listings', 'Every boarding house is reviewed before it goes live.'],
  [MapPinArea, 'Built for Tupi', 'Focused on the SEAIT area — real places, real owners, real distances.'],
  [UsersThree, 'Students first', 'Transparent prices, open slots and direct contact with owners.'],
];

export default function AboutSection({ id, headingTag = 'h2' }) {
  const Heading = headingTag;
  return (
    <section id={id} className="relative scroll-mt-24 overflow-hidden bg-navy-950 px-5 py-20 text-white lg:px-[60px]">
      {/* decorative glows */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-brand-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-navy-500/30 blur-3xl" />

      <div className="relative mx-auto max-w-5xl">
        <div className="rise flex items-center gap-3.5">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 text-white shadow-lg shadow-brand-500/40 ring-1 ring-white/20">
            <Buildings size={24} weight="bold" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-brand-400">About us</p>
            <span className="mt-1.5 block h-1 w-10 rounded-full bg-brand-500" />
          </div>
        </div>
        <Heading className="rise mt-3 text-4xl font-extrabold leading-tight sm:text-5xl">
          Boarding houses in <span className="text-brand-400">Tupi</span>, minus the guesswork
        </Heading>
        <p className="rise mt-5 max-w-2xl text-base leading-relaxed text-slate-300" style={{ animationDelay: '.15s' }}>
          TupiStay helps students find boarding houses in Tupi near SEAIT. Compare price, open slots
          and distance from campus before you visit — and owners get a simple way to list rooms,
          manage slots and handle reservation requests in one place.
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {POINTS.map(([Icon, title, text], i) => (
            <div key={title} className="rise group rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur transition hover:border-brand-400/30 hover:bg-white/10" style={{ animationDelay: `${0.25 + i * 0.1}s` }}>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/15 text-brand-400 ring-1 ring-brand-400/20 transition group-hover:bg-brand-500 group-hover:text-white">
                <Icon size={22} />
              </span>
              <h3 className="mt-4 font-bold">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-400">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
