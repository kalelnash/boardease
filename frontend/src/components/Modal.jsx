import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from './icons';
import { sharedModalStack } from '../lib/modalStack';

const FOCUSABLE = 'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

// Generic accessible modal shell: portal, backdrop + Esc close, scroll lock,
// focus trap, X button. Used by owner listing modals; ListingModal has its own chrome.
export default function Modal({ title, subtitle, onClose, children, maxWidth = 'max-w-2xl' }) {
  const panelRef = useRef(null);
  const closeRef = useRef(null);

  useEffect(() => {
    const seq = sharedModalStack.push();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e) => {
      if (sharedModalStack.isTop(seq) && e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key === 'Tab' && sharedModalStack.isTop(seq) && panelRef.current) {
        const els = panelRef.current.querySelectorAll(FOCUSABLE);
        if (!els.length) return;
        const first = els[0];
        const last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      sharedModalStack.remove(seq);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return createPortal(
    <div className="fade-in fixed inset-0 z-[9998] flex items-end justify-center bg-navy-950/60 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose} role="presentation">
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`dialog-in flex max-h-[92vh] w-full ${maxWidth} flex-col overflow-hidden rounded-t-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-navy-950 sm:rounded-3xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-extrabold text-navy-900 dark:text-white">{title}</h2>
            {subtitle && <p className="truncate text-xs font-medium text-slate-500 dark:text-slate-400">{subtitle}</p>}
          </div>
          <button
            ref={closeRef}
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-navy-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X size={20} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
      </div>
    </div>,
    document.body
  );
}
