import { useCallback, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle } from 'lucide-react';

/**
 * Promise-based confirm dialog.
 * const { confirm, dialog } = useConfirm();
 * if (await confirm('Delete this?')) { ... }
 * Render {dialog} once near the root of the component.
 */
export function useConfirm() {
  const [state, setState] = useState(null); // { message, resolve }
  const resolveRef = useRef(null);

  const confirm = useCallback((message) => {
    return new Promise((resolve) => {
      resolveRef.current = resolve;
      setState({ message });
    });
  }, []);

  const close = (result) => {
    resolveRef.current?.(result);
    resolveRef.current = null;
    setState(null);
  };

  const dialog = state && createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-lagoon-950/50 p-4 backdrop-blur-sm"
      onClick={() => close(false)}
    >
      <div
        className="w-full max-w-sm rounded-3xl border border-lagoon-100 bg-cream p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="alertdialog"
        aria-modal="true"
      >
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-coral-100 text-coral-600">
          <AlertTriangle size={22} />
        </div>
        <p className="text-base font-semibold text-lagoon-950">Are you sure?</p>
        <p className="mt-1 text-sm leading-relaxed text-stone-600">{state.message}</p>
        <div className="mt-5 flex gap-2">
          <button
            onClick={() => close(false)}
            className="flex-1 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50"
          >
            Cancel
          </button>
          <button
            onClick={() => close(true)}
            className="flex-1 rounded-xl bg-lagoon-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-lagoon-800"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>,
    document.body
  );

  return { confirm, dialog };
}
