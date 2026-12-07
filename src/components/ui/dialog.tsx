// Shared accessible Dialog modal component styled to match the preview modal glass surface.
"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import {
  MODAL_BACKDROP_VARIANTS,
  MODAL_PANEL_VARIANTS,
  MOTION_TAP,
} from "@/lib/motion/tokens";

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
}

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
}: DialogProps) {
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <m.div
          key="dialog-backdrop"
          variants={MODAL_BACKDROP_VARIANTS}
          initial="initial"
          animate="animate"
          exit="exit"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--backdrop)] p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <m.div
            key="dialog-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="dialog-title"
            variants={MODAL_PANEL_VARIANTS}
            initial="initial"
            animate="animate"
            exit="exit"
            className="w-full max-w-lg rounded-[24px] border border-[var(--line-strong)] bg-[var(--modal-bg)] p-6 text-[var(--text)] shadow-[var(--shadow-floating)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 id="dialog-title" className="text-lg font-bold text-[var(--text)]">
                  {title}
                </h2>
                {description && (
                  <p className="mt-1 text-sm text-[var(--muted)]">{description}</p>
                )}
              </div>
              <m.button
                type="button"
                whileTap={MOTION_TAP}
                onClick={onClose}
                aria-label="Close dialog"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[12px] border border-[var(--line)] bg-[var(--panel-soft)] text-[var(--text)] transition-colors duration-150 hover:bg-[var(--panel-strong)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </m.button>
            </div>
            {children}
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
