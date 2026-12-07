// Friendly custom 404 page styled on the emerald-glass & light theme surface.
import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="glass-panel w-full max-w-md space-y-5 rounded-[26px] p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[var(--pill-orange-border)] bg-[var(--pill-orange-bg)] text-[var(--pill-orange-text)]">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-bold tracking-wide text-[var(--muted-2)] uppercase">
            404 · Page not found
          </p>
          <h1 className="text-2xl font-bold text-[var(--text)]">
            We couldn&apos;t find that page
          </h1>
          <p className="text-sm text-[var(--muted)]">
            The link may be outdated, or the post or club you are looking for is
            no longer available.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <Link
            href="/"
            className="orange-create-btn inline-flex min-h-[44px] items-center justify-center rounded-[14px] px-5 py-2.5 text-sm font-extrabold transition-all duration-150 hover:brightness-105"
          >
            Back to home
          </Link>
          <Link
            href="/clubs"
            className="inline-flex min-h-[44px] items-center justify-center rounded-[14px] border border-[var(--line-strong)] bg-[var(--panel-soft)] px-5 py-2.5 text-sm font-semibold text-[var(--text)] transition-colors duration-150 hover:bg-[var(--panel-strong)]"
          >
            Browse clubs
          </Link>
        </div>
      </div>
    </main>
  );
}
