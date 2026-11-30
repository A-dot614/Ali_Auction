import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

interface Toast {
  id: number;
  kind: 'success' | 'error';
  message: string;
}

interface ToastContextValue {
  success: (message: string) => void;
  error: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

let nextToastId = 1;

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: (id: number) => void }) {
  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(toast.id), 5_000);

    return () => window.clearTimeout(timer);
  }, [toast.id, onDismiss]);

  return (
    <div
      role={toast.kind === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm shadow-[var(--shadow-lift)] backdrop-blur ${
        toast.kind === 'error'
          ? 'border-red-200 bg-red-50/95 text-red-900'
          : 'border-brand-200 bg-ink-900/95 text-cream-50'
      }`}
    >
      <span
        aria-hidden="true"
        className={`mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full ${
          toast.kind === 'error' ? 'bg-red-100 text-red-700' : 'bg-brass-400 text-ink-900'
        }`}
      >
        {toast.kind === 'error' ? '!' : '✓'}
      </span>
      <span className="flex-1 leading-snug">{toast.message}</span>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={() => onDismiss(toast.id)}
        className="ml-1 inline-flex size-6 shrink-0 items-center justify-center rounded-full font-bold leading-none opacity-70 transition hover:bg-black/10 hover:opacity-100"
      >
        ×
      </button>
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const push = useCallback((kind: Toast['kind'], message: string) => {
    const toast = { id: nextToastId++, kind, message };
    setToasts((current) => [...current, toast]);
  }, []);

  const value: ToastContextValue = {
    success: useCallback((message: string) => push('success', message), [push]),
    error: useCallback((message: string) => push('error', message), [push]),
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-label="Notifications"
        className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2"
      >
        {toasts.map((toast) => (
          <div key={toast.id} className="pointer-events-auto">
            <ToastItem toast={toast} onDismiss={dismiss} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

// Pages remain renderable in isolated tests without a provider.
const noopToast: ToastContextValue = { success: () => undefined, error: () => undefined };

// oxlint-disable-next-line react/only-export-components
export function useToast(): ToastContextValue {
  return useContext(ToastContext) ?? noopToast;
}
