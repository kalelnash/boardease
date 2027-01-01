import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, Info, X } from './icons';
import { subscribe } from '../lib/toast';

const STYLE = {
  success: ['text-emerald-500', CheckCircle2],
  error: ['text-red-500', XCircle],
  info: ['text-brand-500', Info],
};

export default function Toaster() {
  const [items, setItems] = useState([]);
  useEffect(() => subscribe((t) => {
    setItems((list) => [...list.slice(-2), t]);
    setTimeout(() => setItems((list) => list.filter((x) => x.id !== t.id)), 3800);
  }), []);
  return (
    <div className="fixed bottom-5 left-1/2 z-[9998] flex w-[min(92vw,380px)] -translate-x-1/2 flex-col gap-2" role="status" aria-live="polite">
      {items.map((t) => {
        const [color, Icon] = STYLE[t.type];
        return (
          <div key={t.id} className="toast-in flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-navy-900">
            <Icon size={22} className={`shrink-0 ${color}`} />
            <p className="flex-1 text-sm font-semibold text-navy-900 dark:text-white">{t.message}</p>
            <button aria-label="Close" onClick={() => setItems((l) => l.filter((x) => x.id !== t.id))} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
          </div>
        );
      })}
    </div>
  );
}
