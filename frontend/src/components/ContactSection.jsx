import { Mail, Phone, ThumbsUp, MapPin, Copy } from './icons';
import { toast } from '../lib/toast';

const CONTACTS = [
  { label: 'Email', value: 'cjoliva122@gmail.com', icon: Mail, href: 'mailto:cjoliva122@gmail.com', copy: 'cjoliva122@gmail.com' },
  { label: 'Phone', value: '09632308191', icon: Phone, href: 'tel:09632308191', copy: '09632308191' },
  { label: 'Facebook page', value: 'Carl Jave', icon: ThumbsUp, copy: 'Carl Jave' },
  { label: 'Location', value: 'Tupi, South Cotabato', icon: MapPin, copy: 'Tupi, South Cotabato' },
];

function copy(value) {
  navigator.clipboard?.writeText(value).then(() => toast.success('Copied to clipboard'), () => toast.error('Could not copy'));
}

export default function ContactSection({ id, headingTag = 'h2' }) {
  const Heading = headingTag;
  return (
    <section id={id} className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20">
      <div className="grid items-start gap-10 lg:grid-cols-5 lg:gap-16">
        <div className="lg:col-span-2">
          <p className="rise flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-brand-500"><span className="h-0.5 w-8 bg-brand-500" /> Get in touch</p>
          <Heading className="rise mt-3 text-4xl font-extrabold leading-tight text-navy-900 dark:text-white sm:text-5xl" style={{ animationDelay: '.08s' }}>
            Contact <span className="text-brand-500">us</span>
          </Heading>
          <p className="rise mt-4 max-w-md text-slate-500 dark:text-slate-400" style={{ animationDelay: '.16s' }}>
            Questions about a listing, your account or the system? Send us a message and we'll get back to you.
          </p>
          <div className="rise mt-8 hidden items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 dark:border-slate-700 dark:bg-navy-900 lg:flex" style={{ animationDelay: '.24s' }}>
            <MapPin size={18} className="shrink-0 text-brand-500" />
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              Based in Tupi, South Cotabato — near <span className="font-extrabold text-navy-900 dark:text-white">SEAIT</span>, Crossing Rubber.
            </p>
          </div>
        </div>

        <div className="lg:col-span-3">
          <ul className="space-y-4">
            {CONTACTS.map(({ label, value, icon: Icon, href, copy: copyValue }, i) => (
              <li key={label}
                className="rise group flex items-center gap-4 rounded-3xl border border-slate-200 bg-white p-5 transition duration-300 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-xl dark:border-slate-700 dark:bg-navy-900"
                style={{ animationDelay: `${0.15 + i * 0.1}s` }}>
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-brand-600 transition group-hover:bg-brand-500 group-hover:text-white dark:bg-brand-500/15">
                  <Icon size={22} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">{label}</span>
                  {href
                    ? <a href={href} className="mt-0.5 block truncate font-bold text-navy-900 hover:text-brand-600 dark:text-white">{value}</a>
                    : <span className="mt-0.5 block truncate font-bold text-navy-900 dark:text-white">{value}</span>}
                </span>
                <button onClick={() => copy(copyValue)} aria-label={`Copy ${label}`}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:border-brand-500 hover:text-brand-600 dark:border-slate-600 dark:text-slate-300">
                  <Copy size={14} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
