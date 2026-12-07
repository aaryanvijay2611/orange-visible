// Shared ErrorState component displaying a friendly glass alert card and retry action.
import { AlertCircle } from "lucide-react";
import { Card } from "./card";
import { Button } from "./button";

export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  flush?: boolean;
}

export function ErrorState({
  title = "Something went wrong",
  message = "We could not load this right now. Please try again.",
  onRetry,
  retryLabel = "Try again",
  flush = false,
}: ErrorStateProps) {
  return (
    <Card
      role="alert"
      variant="official"
      flush={flush}
      className="flex flex-col items-center justify-center gap-3 py-8 text-center"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--pill-orange-border)] bg-[var(--panel-soft)] text-[var(--pill-orange-text)]">
        <AlertCircle className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="space-y-1">
        <h2 className="text-base font-bold text-[var(--text)]">{title}</h2>
        <p className="max-w-sm text-sm text-[var(--muted)]">{message}</p>
      </div>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          {retryLabel}
        </Button>
      )}
    </Card>
  );
}
