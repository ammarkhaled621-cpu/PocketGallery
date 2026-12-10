// hooks/useToast.tsx – short success/undo messages at the bottom of the screen (C4, D6).
// Screen readers hear every message (announceForAccessibility).
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo } from 'react-native';
import { Toast } from '../components/Toast';

export type ToastOptions = {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  /** Called once when the toast goes away without its action being used. */
  onExpire?: () => void;
  durationMs?: number;
};

type ShownToast = ToastOptions & { key: number };

const ToastContext = createContext<((t: ToastOptions) => void) | null>(null);

/** How long a toast with an action stays. Long enough for Raili to read and reach Undo. */
export const UNDO_TIME_MS = 6000;
const PLAIN_TIME_MS = 3500;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ShownToast | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const current = useRef<ShownToast | null>(null);
  const keyRef = useRef(0);

  const finish = useCallback((usedAction: boolean) => {
    const t = current.current;
    if (!t) return;
    current.current = null;
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setToast(null);
    if (usedAction) t.onAction?.();
    else t.onExpire?.();
  }, []);

  const show = useCallback(
    (options: ToastOptions) => {
      finish(false); // a new message replaces the old one; the old one counts as expired
      const t: ShownToast = { ...options, key: ++keyRef.current };
      current.current = t;
      setToast(t);
      AccessibilityInfo.announceForAccessibility(
        t.actionLabel ? `${t.message}. ${t.actionLabel} button available.` : t.message,
      );
      const duration = t.durationMs ?? (t.actionLabel ? UNDO_TIME_MS : PLAIN_TIME_MS);
      timer.current = setTimeout(() => finish(false), duration);
    },
    [finish],
  );

  useEffect(() => () => finish(false), [finish]);

  const value = useMemo(() => show, [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast && (
        <Toast
          key={toast.key}
          message={toast.message}
          actionLabel={toast.actionLabel}
          onAction={toast.actionLabel ? () => finish(true) : undefined}
        />
      )}
    </ToastContext.Provider>
  );
}

export function useToast(): (t: ToastOptions) => void {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}
