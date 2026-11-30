import { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function ConfirmModal() {
  const { confirmState, closeConfirmation } = useApp();
  const [busy, setBusy] = useState(false);

  if (!confirmState) return null;

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await confirmState.onConfirm();
      closeConfirmation();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hl-confirm-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#131E1A] border border-neutral-200 dark:border-neutral-800 shadow-2xl p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                confirmState.destructive
                  ? 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400'
                  : 'bg-[#E5F5EA] text-[#1B6B4A] dark:bg-[#1B6B4A]/30 dark:text-[#79D49A]'
              }`}
            >
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2
              id="hl-confirm-title"
              className="font-display text-lg font-semibold text-[#202B25] dark:text-[#EDF4F0]"
            >
              {confirmState.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeConfirmation}
            aria-label="Close confirmation dialog"
            className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
          {confirmState.description}
        </p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={closeConfirmation}
            disabled={busy}
            className="px-4 py-2 text-sm font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={busy}
            className={`px-4 py-2 text-sm font-medium rounded-lg text-white transition-colors ${
              confirmState.destructive
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-[#1B6B4A] hover:bg-[#15553A]'
            }`}
          >
            {busy ? 'Processing...' : confirmState.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
