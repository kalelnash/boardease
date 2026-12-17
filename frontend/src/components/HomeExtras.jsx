import { Link } from 'react-router-dom';
import Reveal from './Reveal';

const STEPS = [
  ['Search', 'Set your budget and who can stay.'],
  ['Reserve', 'Open a listing and send a reservation request.'],
  ['Wait for approval', 'The owner approves or declines. Check My Reservations.'],
];
const FAQ = [
  ['Who checks the listings?', 'An admin verifies a listing before students can see it.'],
  ['Can I pay here?', 'No. Payment is arranged directly with the owner.'],
  ['Is a slot sure once I reserve?', 'Only after the owner approves your request.'],
];
const card = 'h-full rounded-2xl border border-slate-200 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-slate-700 dark:bg-navy-900';
const title = 'mb-6 text-3xl font-extrabold text-navy-900 dark:text-white';

export default function HomeExtras() {
  return (
    <div className="space-y-16 px-5 pb-8 lg:px-[60px]">
      <section>
        <h2 className={title}>How it <span className="text-brand-500">works</span></h2>
        <div className="grid gap-5 md:grid-cols-3">
          {STEPS.map(([name, text], i) => (
            <Reveal key={name} delay={i * 120}>
              <div className={card}>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-500 font-bold text-white">{i + 1}</span>
                <h3 className="mt-4 text-lg font-bold">{name}</h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <Reveal>
        <section className="flex flex-wrap items-center justify-between gap-5 rounded-3xl bg-navy-900 p-8 text-white">
          <div>
            <h2 className="text-2xl font-extrabold">Own a boarding house?</h2>
            <p className="mt-1 text-slate-300">List your rooms and manage your slots in one place.</p>
          </div>
          <Link to="/register" className="rounded-xl bg-brand-500 px-6 py-3 font-bold transition hover:scale-105">Register as owner</Link>
        </section>
      </Reveal>

      <section className="max-w-3xl">
        <h2 className={title}>Common <span className="text-brand-500">questions</span></h2>
        {FAQ.map(([q, a]) => (
          <details key={q} className="border-b border-slate-200 py-4 dark:border-slate-700">
            <summary className="cursor-pointer font-semibold">{q}</summary>
            <p className="rise mt-2 text-sm text-slate-500 dark:text-slate-400">{a}</p>
          </details>
        ))}
      </section>
    </div>
  );
}
