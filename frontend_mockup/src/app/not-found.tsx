// Friendly custom 404 page shown when a route or resource cannot be found.
import Link from "next/link";
import { Compass } from "lucide-react";
import { Card } from "@/components/ui/card";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 py-12">
      <Card className="w-full max-w-md space-y-5 p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-peach/70 text-accent-text">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            404 · Page not found
          </p>
          <h1 className="text-2xl font-bold text-ink">
            We couldn&apos;t find that page
          </h1>
          <p className="text-sm text-muted">
            The link may be outdated, or the post or club you are looking for is
            no longer available.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-accent-fill px-5 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-fill"
          >
            Back to home
          </Link>
          <Link
            href="/clubs"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-line bg-white px-5 py-2.5 text-sm font-medium text-ink transition-colors duration-150 hover:bg-peach/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-fill"
          >
            Browse clubs
          </Link>
        </div>
      </Card>
    </main>
  );
}
