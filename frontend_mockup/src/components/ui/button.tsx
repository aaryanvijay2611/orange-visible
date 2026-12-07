// Shared Button component with primary, secondary, danger variants, loading state, and tactile press feedback.
"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { m } from "motion/react";
import { MOTION_TAP } from "@/lib/motion/tokens";

export type ButtonVariant = "primary" | "secondary" | "danger";

type NativeButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"
>;

export interface ButtonProps extends NativeButtonProps {
  variant?: ButtonVariant;
  isLoading?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-accent-fill text-cream hover:bg-accent-fill/90 border border-transparent",
  secondary:
    "bg-cream text-ink border border-line hover:bg-peach/40",
  danger:
    "bg-danger text-cream hover:bg-danger/90 border border-transparent",
};

export function Button({
  variant = "primary",
  isLoading = false,
  disabled,
  className = "",
  children,
  type = "button",
  ...props
}: ButtonProps) {
  const isDisabled = Boolean(disabled || isLoading);

  return (
    <m.button
      type={type}
      disabled={isDisabled}
      whileTap={isDisabled ? undefined : MOTION_TAP}
      className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      <span>{children}</span>
    </m.button>
  );
}
