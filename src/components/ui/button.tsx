// Shared Button component matching the warm orange gradient primary CTA and glass secondary styles.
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
    "orange-create-btn border border-transparent font-extrabold hover:brightness-105",
  secondary:
    "bg-[var(--panel-soft)] text-[var(--text)] border border-[var(--line-strong)] hover:border-[var(--line-hover)] hover:bg-[var(--surface-hover)]",
  danger:
    "bg-[var(--danger-fill)] text-white border border-transparent hover:bg-[var(--danger-hover)]",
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
      className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[14px] px-4 py-2.5 text-sm font-semibold transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      <span>{children}</span>
    </m.button>
  );
}
