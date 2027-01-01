import { Link } from 'react-router-dom';
import { ChevronDown, CheckCircle2, Search, Send, Timer, ShieldCheck, MapPin, HeartHandshake } from './icons';
import Reveal from './Reveal';

const STEPS = [
  ['Search', 'Set your budget and who can stay. Filter by price, gender and open slots.', Search],
  ['Reserve', 'Open a listing and send a reservation request to the owner.', Send],
  ['Wait for approval', 'The owner approves or declines. Track it in My Reservations.', Timer],
];
const FAQ = [
  ['Who checks the listings?', 'An admin verifies a listing before students can see it.'],
  ['Can I pay here?', 'No. Payment is arranged directly with the owner.'],
  ['Is a slot sure once I reserve?', 'Only after the owner approves your request.'],
];
const CHECKS = ['Visit before paying anything', 'Ask if water and electricity are included', 'Ask about curfew and visitor rules', 'Ask how much the deposit is', 'Check the lock, CR and water supply', 'Get a receipt for every payment'];
const card = 'h-full rounded-2xl border border-slate-200 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-slate-700 dark:bg-navy-900';
const title = 'text-3xl font-extrabold text-navy-900 dark:text-white sm:text-4xl';
const subtitle = 'mt-2 max-w-xl text-sm font-medium leading-relaxed text-slate-500 dark:text-slate-400';

export default function HomeExtras() {
  return (
    <div className="space-y-16 px-5 pb-8 lg:px-[60px]">
      <section className="pt-6">
        <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-brand-500">
          <span className="h-0.5 w-8 bg-brand-500" /> Simple process
        </p>
        <h2 className={`${title} mt-1`}>How it <span className="text-brand-500">works</span></h2>
        <p className={`${subtitle} mb-8`}>
          From browsing to moving in — three easy steps, no sign-up needed to look around.
        </p>
        <div className="grid gap-5 md:grid-cols-3">
          {STEPS.map(([name, text, Icon], i) => (
            <Reveal key={name} delay={i * 120}>
              <div className={`${card} relative overflow-hidden`}>
                <span className="pointer-events-none absolute -right-3 -top-5 text-7xl font-extrabold text-slate-100 dark:text-navy-800">{i + 1}</span>
                <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 text-white shadow-lg shadow-brand-500/30">
                  <Icon size={22} />
                </span>
                <p className="relative mt-4 text-xs font-bold uppercase tracking-widest text-brand-500">Step {i + 1}</p>
                <h3 className="relative mt-1 text-lg font-bold text-navy-900 dark:text-white">{name}</h3>
                <p className="relative mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <Reveal>
        <section className="flex flex-wrap items-center justify-between gap-5 rounded-3xl bg-gradient-to-r from-navy-900 to-navy-800 p-8 text-white shadow-xl">
          <div>
            <h2 className="text-2xl font-extrabold">Own a boarding house?</h2>
            <p className="mt-1 text-slate-300">List your rooms and manage your slots in one place.</p>
          </div>
          <Link to="/register" className="rounded-xl bg-brand-500 px-6 py-3 font-bold shadow-lg shadow-brand-500/30 transition hover:scale-105 hover:bg-brand-600">Register as owner</Link>
        </section>
      </Reveal>

      <section>
        <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-brand-500">
          <span className="h-0.5 w-8 bg-brand-500" /> Be smart
        </p>
        <h2 className={`${title} mt-1`}>Before you <span className="text-brand-500">rent</span></h2>
        <p className={`${subtitle} mb-8`}>
          A quick checklist to protect your deposit and your peace of mind.
        </p>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CHECKS.map((c, i) => (
            <li key={c}><Reveal delay={(i % 3) * 100}>
              <div className={`${card} shadow-md`}>
                <span className="flex items-start gap-3">
                  <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-500" />
                  <span className="text-sm font-semibold text-navy-800 dark:text-slate-200">{c}</span>
                </span>
              </div>
            </Reveal></li>
          ))}
        </ul>
      </section>

      <section className="max-w-3xl">
        <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-brand-500">
          <span className="h-0.5 w-8 bg-brand-500" /> Got questions?
        </p>
        <h2 className={`${title} mt-1`}>Common <span className="text-brand-500">questions</span></h2>
        <p className={`${subtitle} mb-2`}>
          Everything students usually ask before their first reservation.
        </p>
        <div className="mt-4">
        {FAQ.map(([q, a]) => (
          <details key={q} className="group border-b-2 border-slate-200 py-4 dark:border-slate-700">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-lg px-2 py-1 font-bold text-navy-900 transition hover:text-brand-600 [&::-webkit-details-marker]:hidden dark:text-white">
              {q}
              <ChevronDown size={18} className="shrink-0 text-brand-500 transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <p className="rise mt-2 px-2 text-sm text-slate-500 dark:text-slate-400">{a}</p>
          </details>
        ))}
        </div>
      </section>
    </div>
  );
}
