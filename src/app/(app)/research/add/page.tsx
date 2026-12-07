// Faculty- and admin-only page for adding a paper to the AI Research Hub.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { fetchCurrentProfileClient } from "@/lib/posts/client-queries";
import { Skeleton } from "@/components/ui";
import { ResearchManager } from "@/components/research/research-manager";

export default function AddResearchPaperPage() {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchCurrentProfileClient().then((profile) => {
      if (!active) return;
      if (!profile || (profile.role !== "faculty" && profile.role !== "admin")) {
        router.replace("/research");
        return;
      }
      setAllowed(true);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [router]);

  if (loading || !allowed) {
    return (
      <div className="mx-auto w-full max-w-2xl space-y-4 px-4 py-4 md:px-6 md:py-8">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  return (
    <div className="centered-form-shell mx-auto w-full max-w-2xl space-y-4 px-4 py-4 md:px-6 md:py-8">
      <Link
        href="/research"
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[var(--muted)] transition-colors hover:text-[var(--text)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to AI Research Hub</span>
      </Link>

      <ResearchManager
        initialPapers={[]}
        canManage={true}
        showAddForm={true}
        onAddedRedirectTo="/research"
      />
    </div>
  );
}
