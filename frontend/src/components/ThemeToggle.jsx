import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

export default function ThemeToggle({ onHero = false }) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => setIsDark(document.documentElement.classList.contains('dark')), []);

  const toggle = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    try { localStorage.setItem('tupistay-theme', next ? 'dark' : 'light'); } catch (e) {}
  };

  return (
    <button
      onClick={toggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={
        'flex h-10 w-10 items-center justify-center rounded-full border transition ' +
        (onHero
          ? 'border-white/40 text-white hover:bg-white/10'
          : 'border-slate-200 text-navy-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800')
      }
    >
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
