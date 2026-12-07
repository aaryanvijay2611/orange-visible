// Accessible full-size image preview lightbox dialog with Escape/backdrop dismissal.
"use client";

import { useEffect } from "react";
import { ExternalLink, X } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import {
  MODAL_BACKDROP_VARIANTS,
  MODAL_PANEL_VARIANTS,
  MOTION_TAP,
} from "@/lib/motion/tokens";
import { SmoothImage } from "@/components/motion/primitives";

export interface ImagePreviewDialogProps {
  open: boolean;
  onClose: () => void;
  src: string | null;
  alt: string;
  title?: string;
}

export function ImagePreviewDialog({
  open,
  onClose,
  src,
  alt,
  title,
}: ImagePreviewDialogProps) {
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
      {open && src && (
        <m.div
          key="image-preview-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={title ? `Image preview: ${title}` : alt}
          variants={MODAL_BACKDROP_VARIANTS}
          initial="initial"
          animate="animate"
          exit="exit"
          onClick={onClose}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--backdrop-strong)] p-3 backdrop-blur-md sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="mb-3 flex w-full max-w-5xl items-center justify-between gap-3"
          >
            <p className="min-w-0 truncate text-sm font-semibold text-white/90">
              {title || alt}
            </p>
            <div className="flex shrink-0 items-center gap-2">
              {!src.startsWith("blob:") && (
                <a
                  href={src}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open original image in new tab"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-white/20"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Open original</span>
                </a>
              )}
              <m.button
                type="button"
                whileTap={MOTION_TAP}
                onClick={onClose}
                aria-label="Close image preview"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[12px] border border-white/20 bg-white/10 text-white transition-colors duration-150 hover:bg-white/20"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </m.button>
            </div>
          </div>

          <m.div
            key="image-preview-panel"
            variants={MODAL_PANEL_VARIANTS}
            initial="initial"
            animate="animate"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[82vh] max-w-[94vw] items-center justify-center overflow-hidden rounded-[18px] border border-white/15 bg-[var(--modal-bg)] shadow-[var(--shadow-floating)]"
          >
            <SmoothImage
              src={src}
              alt={alt}
              width={1600}
              height={1000}
              unoptimized={src.startsWith("blob:")}
              sizes="94vw"
              style={{ width: "auto", height: "auto" }}
              className="max-h-[82vh] max-w-[94vw] object-contain"
            />
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
