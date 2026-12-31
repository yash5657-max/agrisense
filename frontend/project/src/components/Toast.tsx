import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export interface Toast {
  id: number;
  kind: 'success' | 'error';
  text: string;
}

export function ToastStack({ toasts, dismiss }: { toasts: Toast[]; dismiss: (id: number) => void }) {
  return (
    <div className="pointer-events-none fixed bottom-6 right-6 z-[100] flex w-80 flex-col gap-2">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} dismiss={dismiss} />
      ))}
    </div>
  );
}

function ToastItem({ toast, dismiss }: { toast: Toast; dismiss: (id: number) => void }) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const hide = setTimeout(() => setLeaving(true), 3600);
    const remove = setTimeout(() => dismiss(toast.id), 4000);
    return () => {
      clearTimeout(hide);
      clearTimeout(remove);
    };
  }, [toast.id, dismiss]);

  const success = toast.kind === 'success';
  return (
    <div
      role="status"
      className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-4 shadow-lg backdrop-blur transition-all duration-300 ${
        leaving ? 'translate-x-8 opacity-0' : 'translate-x-0 opacity-100'
      } ${success ? 'border-emerald-200 bg-emerald-50/95' : 'border-red-200 bg-red-50/95'}`}
    >
      {success ? (
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
      ) : (
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
      )}
      <p className={`flex-1 text-sm ${success ? 'text-emerald-900' : 'text-red-800'}`}>{toast.text}</p>
      <button
        onClick={() => dismiss(toast.id)}
        className="text-gray-400 transition hover:text-gray-600"
        aria-label="Dismiss"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
