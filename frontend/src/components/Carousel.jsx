import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// Scroll-snap horizontal carousel with arrow buttons.
// Touch swipe works natively via overflow-x scroll.
export default function Carousel({ children, className = '', ariaLabel }) {
  const ref = useRef(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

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

  const btn = 'absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-navy-800 shadow-lg backdrop-blur transition hover:scale-110 hover:bg-white active:scale-95 disabled:pointer-events-none disabled:opacity-0 dark:border-slate-600 dark:bg-navy-800/95 dark:text-white';

  return (
    <div className={`relative ${className}`}>
      <button type="button" aria-label="Scroll left" onClick={() => scrollByCards(-1)} disabled={!canLeft} className={`${btn} left-3`}>
        <ChevronLeft size={22} />
      </button>
      <div
        ref={ref}
        onScroll={update}
        role="region"
        aria-label={ariaLabel}
        className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pb-2"
      >
        {children}
      </div>
      <button type="button" aria-label="Scroll right" onClick={() => scrollByCards(1)} disabled={!canRight} className={`${btn} right-3`}>
        <ChevronRight size={22} />
      </button>
    </div>
  );
}
