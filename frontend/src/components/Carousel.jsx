import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from './icons';

// Scroll-snap horizontal carousel. Arrows stay hidden until the section is
// hovered, keyboard-focused, or the strip was just scrolled — then they fade in.
// Touch swipe works natively via overflow-x scroll.
export default function Carousel({ children, className = '', ariaLabel }) {
  const ref = useRef(null);
  const timer = useRef(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);
  const [hover, setHover] = useState(false);
  const [active, setActive] = useState(false);

  const poke = useCallback(() => {
    setActive(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setActive(false), 1600);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 8);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    update();
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener('resize', update);
    return () => { ro.disconnect(); window.removeEventListener('resize', update); };
  }, [update, children]);

  const scrollByCards = (dir) => {
    const el = ref.current;
    if (!el) return;
    const card = el.querySelector('[data-carousel-card]');
    const amount = card ? card.offsetWidth + 24 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * amount, behavior: 'smooth' });
  };

  const show = hover || active;
  const btn = 'absolute top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200/70 bg-white/85 text-navy-800 shadow-md backdrop-blur-sm transition hover:bg-white hover:shadow-lg focus-visible:bg-white dark:border-slate-700 dark:bg-navy-900/85 dark:text-white dark:hover:bg-navy-900';
  // NB: no `disabled` attr — the global `button:disabled { opacity:.6 }` rule in
  // index.css would override opacity-0 and leave the arrow half-visible.
  const vis = (enabled) => `${btn} ${show && enabled ? 'opacity-100' : 'opacity-0'} ${enabled ? '' : 'pointer-events-none'}`;

  return (
    <div className={`relative ${className}`} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <button type="button" aria-label="Scroll left" aria-disabled={!canLeft} tabIndex={canLeft ? 0 : -1}
        onClick={() => canLeft && scrollByCards(-1)} onFocus={poke} className={`${vis(canLeft)} left-2`}>
        <ChevronLeft size={20} />
      </button>
      <div
        ref={ref}
        onScroll={() => { update(); poke(); }}
        onPointerDown={poke}
        role="region"
        aria-label={ariaLabel}
        className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pb-2"
      >
        {children}
      </div>
      <button type="button" aria-label="Scroll right" aria-disabled={!canRight} tabIndex={canRight ? 0 : -1}
        onClick={() => canRight && scrollByCards(1)} onFocus={poke} className={`${vis(canRight)} right-2`}>
        <ChevronRight size={20} />
      </button>
    </div>
  );
}
