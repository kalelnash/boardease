import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, CheckCircle2, LogOut, Trash2, HelpCircle } from './icons';

/**
 * Promise-based confirm dialog (same API as before).
 * const { confirm, dialog } = useConfirm();
 * if (await confirm('Delete this?')) { ... }
 * Optional: confirm(message, { title, confirmText, cancelText, tone })
 * tone: 'danger' | 'success' | 'info' | 'default' (guessed from the message when not given)
 */
function guess(message) {
  const m = message.toLowerCase();
  if (/delete|remove/.test(m)) return { tone: 'danger', confirmText: 'Delete', cancelText: 'Keep it', title: 'Delete this?' };
  if (/cancel/.test(m)) return { tone: 'danger', confirmText: 'Yes, cancel', cancelText: 'Go back', title: 'Cancel this?' };
  if (/log ?out/.test(m)) return { tone: 'info', confirmText: 'Log out', cancelText: 'Stay', title: 'Log out?' };
  if (/request|reserve|approve|verify|publish|save|send/.test(m)) return { tone: 'success', confirmText: 'Yes, continue', cancelText: 'Not now', title: 'Please confirm' };
  return { tone: 'default', confirmText: 'Confirm', cancelText: 'Cancel', title: 'Are you sure?' };
}

const TONES = {
  danger: { icon: Trash2, ring: 'bg-red-100 text-red-600 dark:bg-red-500/15', btn: 'bg-red-600 hover:bg-red-700 shadow-red-600/30' },
  success: { icon: CheckCircle2, ring: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15', btn: 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/30' },
  info: { icon: LogOut, ring: 'bg-slate-100 text-navy-800 dark:bg-slate-700 dark:text-white', btn: 'bg-navy-900 hover:bg-navy-800 shadow-navy-900/30' },
  default: { icon: HelpCircle, ring: 'bg-brand-100 text-brand-600 dark:bg-brand-500/15', btn: 'bg-brand-500 hover:bg-brand-600 shadow-brand-500/30' },
};

export function useConfirm() {
  const [state, setState] = useState(null);
  const resolveRef = useRef(null);
  const okRef = useRef(null);

  const confirm = useCallback((message, options = {}) => new Promise((resolve) => {
    resolveRef.current = resolve;
    setState({ message, ...guess(message), ...options });
  }), []);

  const close = useCallback((result) => {
    resolveRef.current?.(result);
    resolveRef.current = null;
    setState(null);
  }, []);

  useEffect(() => {
    if (!state) return;
    okRef.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(false); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [state, close]);

  let dialog = null;
  if (state) {
    const t = TONES[state.tone] || TONES.default;
    const Icon = t.icon;
    dialog = createPortal(
      <div className="fade-in fixed inset-0 z-[9999] flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm" onClick={() => close(false)}>
        <div className="dialog-in w-full max-w-sm rounded-3xl bg-white p-7 text-center shadow-2xl dark:bg-navy-900" onClick={(e) => e.stopPropagation()} role="alertdialog" aria-modal="true" aria-labelledby="cd-title">
          <div className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full ${t.ring}`}><Icon size={30} /></div>
          <h2 id="cd-title" className="text-xl font-extrabold text-navy-900 dark:text-white">{state.title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-300">{state.message}</p>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button onClick={() => close(false)} className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800">{state.cancelText}</button>
            <button ref={okRef} onClick={() => close(true)} className={`rounded-xl px-4 py-3 text-sm font-bold text-white shadow-lg ${t.btn}`}>{state.confirmText}</button>
          </div>
        </div>
      </div>,
      document.body
    );
  }
  return { confirm, dialog };
}

export { AlertTriangle };
