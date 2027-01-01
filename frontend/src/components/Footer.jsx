import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin } from './icons';
import { useAuth } from '../auth';

// roles: undefined = guests only, otherwise which roles may see the link
const COLUMNS = [
  {
    title: 'Explore',
    links: [
      ['All rooms', '/rooms'],
      ['Map view', '/map'],
      ['Favorites', '/favorites', ['student']],
      ['About us', '/about'],
    ],
  },
  {
    title: 'For students',
    roles: ['student'],
    links: [
      ['Browse rooms', '/rooms'],
      ['My reservations', '/reservations', ['student']],
      ['Save favorites', '/favorites', ['student']],
      ['Contact us', '/contact'],
    ],
  },
  {
    title: 'For owners',
    roles: ['owner'],
    links: [
      ['List your property', '/register', []],
      ['My listings', '/my-listings', ['owner']],
      ['How it works', '/#about'],
      ['Get in touch', '/contact'],
    ],
  },
  {
    title: 'Company',
    links: [
      ['About TupiStay', '/about'],
      ['Contact', '/contact'],
      ['Privacy Policy', '/privacy'],
      ['Terms & Conditions', '/terms'],
    ],
  },
];

const CONTACTS = [
  { icon: Mail, label: 'Email', value: 'cjoliva122@gmail.com', href: 'mailto:cjoliva122@gmail.com' },
  { icon: Phone, label: 'Phone', value: '09632308191', href: 'tel:09632308191' },
  { icon: MapPin, label: 'Location', value: 'Tupi, South Cotabato' },
];

const linkCls = 'text-sm text-slate-400 transition hover:text-brand-400';

export default function Footer() {
  const { user } = useAuth();
  const role = user?.role;
  const isGuest = !user;
  const year = new Date().getFullYear();

  const visibleColumns = COLUMNS
    .filter((col) => !col.roles || isGuest || col.roles.includes(role))
    .map((col) => ({
      ...col,
      links: col.links.filter(([, , roles]) => {
        if (!roles) return true;
        if (roles.length === 0) return isGuest; // register: guests only
        return isGuest || roles.includes(role);
      }),
    }))
    .filter((col) => col.links.length > 0);

  if (role === 'admin') {
    visibleColumns[0]?.links.push(['Admin Dashboard', '/admin']);
  }

  return (
    <footer className="mt-8 bg-navy-950 pb-6 pt-10 text-slate-300">
      <div className="mx-auto w-full max-w-[1400px] px-5 lg:px-[60px]">
        {/* CTA card */}
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-500 to-brand-600 px-7 py-8 text-white shadow-2xl shadow-brand-500/20 sm:px-12 sm:py-10">
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <h2 className="text-2xl font-extrabold leading-tight sm:text-3xl">
                {isGuest ? 'Looking for a room — or have one to share?' : 'Find your next room in Tupi'}
              </h2>
              <p className="mt-2 text-sm font-medium text-white/85 sm:text-base">
                {isGuest
                  ? 'Browse verified boarding houses near SEAIT, or list your property and reach students directly.'
                  : 'Every listing is reviewed by an admin before it goes live — keep browsing verified homes.'}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link to="/rooms"
                className="rounded-xl bg-white px-6 py-3 text-sm font-bold text-brand-600 shadow-lg transition hover:bg-slate-100 active:scale-95">
                Browse rooms
              </Link>
              {isGuest && (
                <Link to="/register"
                  className="rounded-xl border border-white/40 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20 active:scale-95">
                  List your property
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Link columns */}
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2.5">
              <img src="/tupistay_kubo.png" alt="TupiStay" className="h-11 w-11 rounded-full object-cover shadow-md ring-2 ring-brand-500/30" />
              <span className="font-display text-2xl font-extrabold tracking-tight text-white">TupiStay</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">
              A boarding-house finder for students in Tupi, South Cotabato. Every listing is reviewed by an admin before it goes live.
            </p>
            <ul className="mt-5 space-y-2.5">
              {CONTACTS.map(({ icon: Icon, label, value, href }) => (
                <li key={label} className="flex items-center gap-2.5 text-sm text-slate-400">
                  <Icon size={15} className="shrink-0 text-brand-400" />
                  {href ? (
                    <a href={href} className="transition hover:text-brand-400">{value}</a>
                  ) : (
                    <span>{value}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {visibleColumns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">{col.title}</p>
              <ul className="mt-4 space-y-2.5">
                {col.links.map(([label, to]) => (
                  <li key={label}>
                    <Link to={to} className={linkCls}>{label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-5 sm:flex-row">
          <p className="text-xs text-slate-500">© {year} TupiStay · Tupi, South Cotabato</p>
          <div className="flex items-center gap-5 text-xs">
            <Link to="/privacy" className="text-slate-400 transition hover:text-brand-400">Privacy Policy</Link>
            <Link to="/terms" className="text-slate-400 transition hover:text-brand-400">Terms & Conditions</Link>
          </div>
          <div className="flex items-center gap-2">
            {CONTACTS.filter((c) => c.href).map(({ icon: Icon, label, href }) => (
              <a key={label} href={href} aria-label={label}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-slate-400 transition hover:border-brand-400/50 hover:text-brand-400">
                <Icon size={15} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
