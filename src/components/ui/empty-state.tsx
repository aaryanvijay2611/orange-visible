// Shared EmptyState component rendered on a glass panel with a clear next action.
import type { ReactNode } from "react";
import Link from "next/link";
import { Card } from "./card";
import { Button } from "./button";

export interface EmptyStateProps {
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  icon?: ReactNode;
  flush?: boolean;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
  icon,
  flush = false,
}: EmptyStateProps) {
  return (
    <Card
      flush={flush}
      className="flex flex-col items-center justify-center gap-3 py-10 text-center"
    >
      {icon && (
        <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--pill-orange-border)] bg-[var(--pill-orange-bg)] text-[var(--pill-orange-text)]">
          {icon}
        </div>
      )}
      <div className="space-y-1">
        <h2 className="text-base font-bold text-[var(--text)]">{title}</h2>
        {description && (
          <p className="max-w-sm text-sm text-[var(--muted)]">{description}</p>
        )}
      </div>
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="orange-create-btn inline-flex min-h-[44px] items-center justify-center rounded-[14px] px-4 py-2.5 text-sm font-extrabold transition-all duration-150 hover:brightness-105"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && !actionHref && onAction && (
        <Button onClick={onAction}>{actionLabel}</Button>
      )}
    </Card>
  );
}
