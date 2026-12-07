// Shared EmptyState component showing a clear message and a next action.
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
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
  icon,
}: EmptyStateProps) {
  return (
    <Card className="flex flex-col items-center justify-center gap-3 py-10 text-center">
      {icon && (
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-peach/60 text-accent-text">
          {icon}
        </div>
      )}
      <div className="space-y-1">
        <h2 className="text-base font-semibold text-ink">{title}</h2>
        {description && <p className="max-w-sm text-sm text-muted">{description}</p>}
      </div>
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-accent-fill px-4 py-2.5 text-sm font-semibold text-cream transition-colors duration-150 hover:bg-accent-fill/90"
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
