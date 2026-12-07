// Shared Badge component matching the preview pill system across dark and light modes.
import type { ReactNode } from "react";

export type BadgeVariant =
  | "official"
  | "club"
  | "project"
  | "creative"
  | "research"
  | "campus"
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
  official:
    "bg-[var(--pill-orange-bg)] text-[var(--pill-orange-text)] border border-[var(--pill-orange-border)]",
  club:
    "bg-[var(--pill-green-bg)] text-[var(--pill-green-text)] border border-[var(--pill-green-border)]",
  project:
    "bg-[var(--badge-project-bg)] text-[var(--badge-project-text)] border border-[var(--badge-project-border)]",
  creative:
    "bg-[var(--badge-creative-bg)] text-[var(--badge-creative-text)] border border-[var(--badge-creative-border)]",
  research:
    "bg-[var(--pill-green-bg)] text-[var(--pill-green-text)] border border-[var(--pill-green-border)]",
  campus:
    "bg-[var(--pill-green-bg)] text-[var(--pill-green-text)] border border-[var(--pill-green-border)]",
  faculty:
    "bg-[var(--pill-orange-bg)] text-[var(--pill-orange-text)] border border-[var(--pill-orange-border)]",
  admin:
    "bg-[var(--text)] text-[var(--bg)] border border-transparent",
  retracted:
    "bg-[var(--panel-soft)] text-[var(--muted)] border border-[var(--line-strong)]",
  role:
    "bg-[var(--panel-soft)] text-[var(--text)] border border-[var(--line)]",
  neutral:
    "bg-[var(--bg-pill)] text-[var(--muted)] border border-[var(--line)]",
};

export function Badge({
  variant = "neutral",
  children,
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wide ${BADGE_VARIANTS[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
