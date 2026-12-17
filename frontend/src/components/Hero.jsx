import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Banknote, Users } from 'lucide-react';

function HeroImage() {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-slate-300 text-slate-500">
        <Banknote size={40} strokeWidth={1.5} />
        <span className="font-mono text-sm">hero.jpg</span>
      </div>
    );
  }
  return <img src="/images/hero.jpg" alt="Bright boarding house room" className="h-full w-full object-cover" onError={() => setFailed(true)} />;
}

export default function Hero({ maxPrice, gender, onMaxPrice, onGender }) {
  return (
    <section className="relative flex min-h-[80vh] items-center justify-center overflow-hidden">
      <HeroImage />
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/35 to-black/60" />

      <div className="relative z-10 mx-auto w-full max-w-4xl px-5 pb-16 pt-36 text-center">
        <h1 className="text-4xl font-extrabold leading-tight text-blue-500 sm:text-6xl">
          Find Your Boarding House<br />in Tupi
        </h1>
        <p className="mt-4 text-lg font-medium text-slate-200 sm:text-xl">
          Verified rooms near SEAIT
        </p>

        <form
          onSubmit={(e) => e.preventDefault()}
          className="mx-auto mt-8 flex max-w-2xl items-center gap-2 rounded-full border-2 border-brand-400 bg-white p-2 shadow-2xl"
        >
          <div className="flex min-w-0 flex-1 items-center gap-2 px-3">
            <Banknote size={18} className="shrink-0 text-brand-500" />
            <input
              type="number"
              min="0"
              inputMode="numeric"
              placeholder="Max price / month"
              value={maxPrice}
              onChange={(e) => onMaxPrice(e.target.value)}
              className="w-full bg-transparent text-sm font-medium text-navy-900 outline-none placeholder:text-slate-400"
            />
          </div>
          <div className="hidden h-6 w-px bg-slate-200 sm:block" />
          <div className="hidden items-center gap-2 px-2 sm:flex">
            <Users size={18} className="shrink-0 text-brand-500" />
            <select
              value={gender}
              onChange={(e) => onGender(e.target.value)}
              className="bg-transparent text-sm font-medium text-navy-900 outline-none"
            >
              <option value="">Any gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="mixed">Mixed</option>
            </select>
          </div>
          <button
            type="submit"
            aria-label="Search rooms"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white shadow-lg transition hover:bg-brand-600"
          >
            <Search size={20} />
          </button>
        </form>

        <p className="mt-6 text-sm font-medium text-white/90">
          Have a boarding house?{' '}
          <Link to="/my-listings" className="font-bold text-brand-300 underline underline-offset-4 hover:text-brand-200">
            List it with TupiStay
          </Link>
        </p>
      </div>
    </section>
  );
}
