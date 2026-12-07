// Shared Badge component for Official, Club, Faculty/Admin, Retracted, and Role signals.
import type { ReactNode } from "react";

export type BadgeVariant =
  | "official"
  | "club"
  | "faculty"
  | "admin"
  | "retracted"
  | "role"
  | "neutral";

export interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

const BADGE_VARIANTS: Record<BadgeVariant, string> = {
  official: "bg-accent-fill text-cream",
  club: "bg-dark-green text-cream",
  faculty: "bg-peach text-ink border border-deep-orange/40",
  admin: "bg-ink text-cream",
  retracted: "bg-line text-ink border border-muted/30",
  role: "bg-peach/60 text-ink border border-line",
  neutral: "bg-cream text-muted border border-line",
};

export function Badge({
  variant = "neutral",
  children,
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wide ${BADGE_VARIANTS[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
