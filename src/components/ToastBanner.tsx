import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  kind: 'success' | 'error';
  text: string;
}

interface ToastBannerProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function ToastBanner({ toast, onDismiss }: ToastBannerProps) {
  if (!toast) return null;

  const isSuccess = toast.kind === 'success';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] max-w-md"
    >
      <div
        className={`flex items-start gap-3 rounded-lg border px-4 py-3 shadow-lg transition-all duration-150 ${
          isSuccess
            ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-100'
            : 'border-red-300 bg-red-50 text-red-950 dark:border-red-800 dark:bg-red-950 dark:text-red-100'
        }`}
      >
        {isSuccess ? (
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400"
            aria-hidden="true"
          />
        ) : (
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-red-700 dark:text-red-400"
            aria-hidden="true"
          />
        )}
        <div className="flex-1 text-sm leading-snug">
          <p className="font-semibold">
            {isSuccess ? 'Action completed' : 'Action blocked'}
          </p>
          <p className="mt-0.5 opacity-90">{toast.text}</p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="rounded p-1 opacity-70 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-blue-600 cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
