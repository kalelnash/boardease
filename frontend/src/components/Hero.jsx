import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';

const field = 'mt-1 w-full bg-transparent text-base font-semibold text-navy-900 outline-none';

export default function Hero({ maxPrice, gender, onMaxPrice, onGender }) {
  const [noPhoto, setNoPhoto] = useState(false);
  return (
    <section className="relative">
      <div className="relative flex min-h-[78vh] items-end overflow-hidden bg-navy-800">
        {noPhoto ? (
          <span className="absolute right-6 top-28 rounded border border-dashed border-white/50 px-4 py-2 text-sm text-white/70">hero.jpg</span>
        ) : (
          <img src="https://i.pinimg.com/originals/f2/a7/25/f2a7251d38e9e13eb1fc3e777ca26db0.jpg" alt="" onError={() => setNoPhoto(true)} className="hero-zoom absolute inset-0 h-full w-full object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950/85 via-navy-950/50 to-transparent" />
        <div className="relative w-full px-5 pb-28 pt-32 text-white lg:px-[60px]">
          <h1 className="rise max-w-3xl text-4xl font-extrabold leading-tight sm:text-6xl">Find your boarding house in Tupi</h1>
          <p className="rise mt-4 text-lg text-slate-200" style={{ animationDelay: '.12s' }}>Verified rooms near SEAIT</p>
          <p className="rise mt-6 text-sm" style={{ animationDelay: '.24s' }}>
            Have a boarding house? <Link to="/my-listings" className="font-bold text-brand-300 underline">List it with TupiStay</Link>
          </p>
        </div>
      </div>

      <form
        onSubmit={(e) => { e.preventDefault(); document.getElementById('rooms').scrollIntoView({ behavior: 'smooth' }); }}
        className="rise relative z-10 mx-5 -mt-12 grid gap-4 rounded-2xl bg-white p-5 shadow-2xl sm:grid-cols-[1fr_1fr_auto] lg:mx-[60px] lg:max-w-3xl"
        style={{ animationDelay: '.36s' }}
      >
        <label className="text-xs text-slate-500">Max price per month
          <input type="number" min="0" placeholder="Any budget" value={maxPrice} onChange={(e) => onMaxPrice(e.target.value)} className={field} />
        </label>
        <label className="text-xs text-slate-500">Who can stay
          <select value={gender} onChange={(e) => onGender(e.target.value)} className={field}>
            <option value="">Anyone</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="mixed">Mixed</option>
          </select>
        </label>
        <button className="flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-7 py-3 font-bold text-white transition hover:bg-brand-600 active:scale-95">
          <Search size={18} /> Search
        </button>
      </form>
    </section>
  );
}
