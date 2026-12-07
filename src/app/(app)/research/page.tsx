// AI Research Hub page styled in frosted glass panels with animated category filter pills.
"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import { m } from "motion/react";
import { createClient } from "@/lib/supabase/client";
import { fetchCurrentProfileClient } from "@/lib/posts/client-queries";
import { RESEARCH_CATEGORIES } from "@/lib/research/constants";
import { MOTION_SPRING, MOTION_TAP } from "@/lib/motion/tokens";
import type { ResearchPaper, Role } from "@/types/database";
import { ErrorState, Skeleton } from "@/components/ui";
import { ResearchManager } from "@/components/research/research-manager";

function ResearchHubInner() {
  const searchParams = useSearchParams();
  const rawCategory = searchParams.get("category");
  const activeCategory =
    rawCategory &&
    (RESEARCH_CATEGORIES as readonly string[]).includes(rawCategory)
      ? rawCategory
      : undefined;

  const [role, setRole] = useState<Role>("student");
  const [papers, setPapers] = useState<ResearchPaper[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const requestIdRef = useRef(0);

  // Fetch current role once on mount instead of re-querying auth on every category chip click.
  useEffect(() => {
    let active = true;
    fetchCurrentProfileClient().then((profile) => {
      if (active && profile) setRole(profile.role);
    });
    return () => {
      active = false;
    };
  }, []);

  const loadPapers = useCallback(async () => {
    const reqId = ++requestIdRef.current;
    setLoading(true);
    setError(null);
    const supabase = createClient();

    let query = supabase
      .from("research_papers")
      .select(
        "id, title, authors, year, category, summary, link_url, created_by, created_at"
      )
      .order("created_at", { ascending: false });

    if (activeCategory) {
      query = query.eq("category", activeCategory);
    }

    const papersRes = await query;
    if (reqId !== requestIdRef.current) return;

    if (papersRes.error) {
      setError("Could not load research papers right now.");
      setPapers([]);
    } else {
      setPapers((papersRes.data ?? []) as ResearchPaper[]);
    }
    setLoading(false);
  }, [activeCategory]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadPapers();
  }, [loadPapers]);

  const canManage = role === "faculty" || role === "admin";

  return (
    <div className="glass-panel flex-1 overflow-hidden">
      <div className="space-y-5 px-4 pt-4 pb-4 md:px-6 md:pt-6 md:pb-5">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-[10px] font-extrabold tracking-[1.7px] text-[var(--orange)] uppercase">
              Curated learning
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">
              AI Research Hub
            </h1>
            <p className="text-sm text-[var(--muted)]">
              Curated papers recommended by faculty and administrators.
            </p>
          </div>

          {canManage && (
            <m.div whileTap={MOTION_TAP}>
              <Link
                href="/research/add"
                className="orange-create-btn inline-flex min-h-[44px] items-center gap-1.5 rounded-[14px] px-4 py-2 text-sm font-extrabold transition-all duration-150 hover:brightness-105"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add paper</span>
              </Link>
            </m.div>
          )}
        </header>

        <nav aria-label="Research categories" className="flex flex-wrap gap-2">
          <m.div whileTap={MOTION_TAP}>
            <Link
              href="/research"
              aria-current={!activeCategory ? "page" : undefined}
              className={`relative inline-flex min-h-[40px] items-center rounded-full border px-4 py-1.5 text-xs font-bold transition-colors duration-150 ${
                !activeCategory
                  ? "border-transparent text-[var(--primary-fg)]"
                  : "border-[var(--line)] bg-[var(--bg-pill)] text-[var(--muted)] hover:border-[var(--line-hover)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
              }`}
            >
              {!activeCategory && (
                <m.span
                  layoutId="research-category-pill"
                  transition={MOTION_SPRING.snappy}
                  aria-hidden="true"
                  className="orange-create-btn absolute inset-0 rounded-full"
                />
              )}
              <span className="relative z-10">All</span>
            </Link>
          </m.div>
          {RESEARCH_CATEGORIES.map((cat) => {
            const selected = activeCategory === cat;
            return (
              <m.div key={cat} whileTap={MOTION_TAP}>
                <Link
                  href={`/research?category=${encodeURIComponent(cat)}`}
                  aria-current={selected ? "page" : undefined}
                  className={`relative inline-flex min-h-[40px] items-center rounded-full border px-4 py-1.5 text-xs font-bold transition-colors duration-150 ${
                    selected
                      ? "border-transparent text-[var(--primary-fg)]"
                      : "border-[var(--line)] bg-[var(--bg-pill)] text-[var(--muted)] hover:border-[var(--line-hover)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
                  }`}
                >
                  {selected && (
                    <m.span
                      layoutId="research-category-pill"
                      transition={MOTION_SPRING.snappy}
                      aria-hidden="true"
                      className="orange-create-btn absolute inset-0 rounded-full"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </Link>
              </m.div>
            );
          })}
        </nav>
      </div>

      {loading ? (
        <div className="divide-y divide-[var(--line)] border-t border-[var(--line)]">
          <Skeleton className="h-36 w-full rounded-none" />
          <Skeleton className="h-36 w-full rounded-none" />
        </div>
      ) : error ? (
        <div className="flush-stack">
          <ErrorState
            flush
            title="Could not load research hub"
            message={error}
            onRetry={loadPapers}
          />
        </div>
      ) : (
        <ResearchManager
          key={activeCategory ?? "all"}
          initialPapers={papers}
          canManage={canManage}
          showAddForm={false}
          flush
        />
      )}
    </div>
  );
}

export default function ResearchPage() {
  return (
    <Suspense
      fallback={
        <div className="glass-panel flex-1 space-y-4 p-6">
          <Skeleton className="h-10 w-56" />
          <Skeleton className="h-36 w-full rounded-none" />
        </div>
      }
    >
      <ResearchHubInner />
    </Suspense>
  );
}
