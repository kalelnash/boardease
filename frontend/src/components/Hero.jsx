import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Coins, ArrowRight, Venus, Mars, VenusAndMars } from './icons';
import HeroSearch from './HeroSearch';

export default function Hero({ maxPrice, gender, onMaxPrice, onGender }) {
  const chips = [
    ['Under ₱1,000', Coins, maxPrice === '1000', () => onMaxPrice(maxPrice === '1000' ? '' : '1000')],
    ['Female only', Venus, gender === 'female', () => onGender(gender === 'female' ? '' : 'female')],
    ['Male only', Mars, gender === 'male', () => onGender(gender === 'male' ? '' : 'male')],
    ['Mixed', VenusAndMars, gender === 'mixed', () => onGender(gender === 'mixed' ? '' : 'mixed')],
  ];
  const [noPhoto, setNoPhoto] = useState(false);
  return (
    <section className="relative">
      <div className="relative flex min-h-[82vh] items-end overflow-hidden bg-navy-800">
        {noPhoto ? (
          <span className="absolute right-6 top-28 rounded border border-dashed border-white/50 px-4 py-2 text-sm text-white/70">bh-photo.jpg</span>
        ) : (
          <img src="/images/bh-photo.jpg" alt="" onError={() => setNoPhoto(true)} className="hero-zoom absolute inset-0 h-full w-full object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/70 to-navy-950/25" />

        <div className="relative mx-auto w-full max-w-[1400px] px-4 pb-32 pt-28 text-left text-white lg:px-2">
          <h1 className="rise max-w-2xl text-balance text-4xl font-extrabold leading-tight sm:text-6xl" style={{ animationDelay: '.1s' }}>
            Find a room in Tupi that fits you
          </h1>
          <p className="rise mt-4 max-w-xl text-lg text-slate-200" style={{ animationDelay: '.2s' }}>
            Compare price, open slots and distance from SEAIT. Every listing is checked by an admin.
          </p>
          <p className="rise mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm" style={{ animationDelay: '.35s' }}>
            <span className="font-semibold text-white/90">Have a boarding house?</span>
            <Link to="/my-listings" className="group/l inline-flex items-center gap-1 font-bold text-brand-400 transition hover:text-brand-300">
              List it with TupiStay
              <ArrowRight size={14} weight="bold" className="transition-transform duration-200 group-hover/l:translate-x-1" />
            </Link>
          </p>
          <div className="hero-chips mt-6 flex flex-wrap items-center gap-2.5">
            {chips.map(([label, Icon, on, click], i) => (
              <button key={label} type="button" aria-pressed={on} onClick={click}
                style={{ animationDelay: `${0.45 + i * 0.09}s` }}
                className={`rise flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-bold backdrop-blur-md transition-all duration-200 ${
                  on
                    ? 'border-brand-400 bg-brand-500 text-white shadow-lg shadow-brand-500/40'
                    : 'border-white/20 bg-white/10 text-white/85 hover:border-white/40 hover:bg-white/20 hover:text-white'
                }`}>
                <Icon size={15} weight={on ? 'fill' : 'duotone'} /> {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="hero-float relative z-10 mx-auto -mt-10 w-full max-w-[1400px] px-4 lg:px-2">
        <HeroSearch maxPrice={maxPrice} gender={gender} onMaxPrice={onMaxPrice} onGender={onGender} />
      </div>
    </section>
  );
}
