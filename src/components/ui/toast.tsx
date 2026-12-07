// Shared Toast provider and isolated ToastViewport matching the floating glass toast style.
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { X } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { MOTION_SPRING, TOAST_VARIANTS } from "@/lib/motion/tokens";

export type ToastVariant = "success" | "error" | "info";

export interface ToastItem {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  showToast: (message: string, variant?: ToastVariant) => void;
}

type ToastListener = (item: ToastItem) => void;

const ToastContext = createContext<ToastContextValue | null>(null);

const TOAST_CLASSES: Record<ToastVariant, string> = {
  success: "border-[var(--pill-green-border)] text-[var(--text)]",
  error: "border-[var(--pill-orange-border)] text-[var(--text)]",
  info: "border-[var(--line-strong)] text-[var(--text)]",
};

const MAX_VISIBLE_TOASTS = 3;

function ToastViewport({
  subscribe,
}: {
  subscribe: (listener: ToastListener) => () => void;
}) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  const dismiss = useCallback((id: number) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const timers = timersRef.current;
    const unsubscribe = subscribe((item) => {
      setToasts((prev) => [...prev.slice(-(MAX_VISIBLE_TOASTS - 1)), item]);
      const timer = setTimeout(() => {
        dismiss(item.id);
      }, 3500);
      timers.set(item.id, timer);
    });

    return () => {
      unsubscribe();
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, [subscribe, dismiss]);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-24 z-50 mx-auto flex w-full max-w-sm flex-col items-center gap-2 px-4 md:bottom-6"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <m.div
            key={toast.id}
            layout="position"
            variants={TOAST_VARIANTS}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={MOTION_SPRING.gentle}
            role="status"
            className={`pointer-events-auto flex w-full items-center justify-between gap-3 rounded-[14px] border bg-[var(--modal-bg)] px-4 py-3 text-xs font-semibold shadow-[var(--shadow-floating)] backdrop-blur-md ${TOAST_CLASSES[toast.variant]}`}
          >
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Dismiss notification"
              className="inline-flex min-h-[44px] min-w-[44px] -my-2 -mr-2 items-center justify-center rounded-lg text-[var(--muted)] transition-colors duration-150 hover:text-[var(--text)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </m.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const listenersRef = useRef<Set<ToastListener>>(new Set());
  const nextIdRef = useRef(1);

  const subscribe = useCallback((listener: ToastListener) => {
    listenersRef.current.add(listener);
    return () => {
      listenersRef.current.delete(listener);
    };
  }, []);

  const showToast = useCallback(
    (message: string, variant: ToastVariant = "info") => {
      const id = nextIdRef.current++;
      const item: ToastItem = { id, message, variant };
      listenersRef.current.forEach((listener) => listener(item));
    },
    []
  );

  const contextValue = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <ToastViewport subscribe={subscribe} />
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider.");
  }
  return ctx;
}
