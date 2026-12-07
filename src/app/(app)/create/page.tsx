// Client-rendered Create post page supporting destination/club preselection from query params.
"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  fetchAdministeredClubIdsClient,
  fetchAllClubsClient,
  fetchCurrentProfileClient,
} from "@/lib/posts/client-queries";
import type { ClubListItem, PostVisibility, Profile } from "@/types/database";
import { Skeleton } from "@/components/ui";
import { CreatePostForm } from "./create-post-form";

function CreatePostInner() {
  const searchParams = useSearchParams();
  const rawVisibility =
    searchParams.get("visibility") ?? searchParams.get("destination");
  const clubParam = searchParams.get("club");

  const [profile, setProfile] = useState<Profile | null>(null);
  const [clubs, setClubs] = useState<ClubListItem[]>([]);
  const [adminClubIds, setAdminClubIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      const current = await fetchCurrentProfileClient();
      if (!active || !current) return;

      const [allClubs, adminIds] = await Promise.all([
        fetchAllClubsClient(),
        fetchAdministeredClubIdsClient(current.id),
      ]);
      if (!active) return;

      setProfile(current);
      setClubs(allClubs);
      setAdminClubIds(adminIds);
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading || !profile) {
    return (
      <div className="mx-auto w-full max-w-2xl space-y-4 px-4 py-4 md:px-6 md:py-8">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  const initialVisibility: PostVisibility =
    rawVisibility === "club" || rawVisibility === "both"
      ? rawVisibility
      : clubParam
        ? "club"
        : "home";

  const matchedClub = clubParam
    ? clubs.find((c) => c.id === clubParam || c.slug === clubParam)
    : undefined;

  return (
    <div className="centered-form-shell mx-auto w-full max-w-2xl space-y-4 px-0 py-4 md:px-6 md:py-8">
      <header className="space-y-1 px-4 md:px-0">
        <p className="text-[10px] font-extrabold tracking-[1.7px] text-[var(--orange)] uppercase">
          Share with campus
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">
          Create a post
        </h1>
        <p className="text-sm text-[var(--muted)]">
          Share an update with the home feed, a club, or both.
        </p>
      </header>

      <CreatePostForm
        userId={profile.id}
        userRole={profile.role}
        clubs={clubs}
        administeredClubIds={adminClubIds}
        initialVisibility={initialVisibility}
        initialClubId={matchedClub?.id ?? ""}
      />
    </div>
  );
}

export default function CreatePostPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-2xl space-y-4 px-4 py-4 md:px-6 md:py-8">
          <Skeleton className="h-8 w-44" />
          <Skeleton className="h-96 w-full" />
        </div>
      }
    >
      <CreatePostInner />
    </Suspense>
  );
}
