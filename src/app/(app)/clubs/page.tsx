// Client-rendered Clubs directory page styled in a frosted glass panel with 1:1 club cards.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Users } from "lucide-react";
import {
  fetchAllClubsClient,
  fetchCurrentProfileClient,
} from "@/lib/posts/client-queries";
import type { ClubListItem, Role } from "@/types/database";
import { ClubCard } from "@/components/clubs/club-card";
import { MotionPage } from "@/components/motion/primitives";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui";

export default function ClubsPage() {
  const [clubs, setClubs] = useState<ClubListItem[]>([]);
  const [role, setRole] = useState<Role>("student");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([fetchAllClubsClient(), fetchCurrentProfileClient()])
      .then(([rows, profile]) => {
        if (!active) return;
        setClubs(rows);
        if (profile) setRole(profile.role);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError("Could not load clubs right now.");
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const isAdmin = role === "admin";

  if (loading) {
    return (
      <div className="glass-panel flex-1 space-y-4 p-5 md:p-6">
        <Skeleton className="h-8 w-36" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <Skeleton className="aspect-square w-full rounded-[20px]" />
          <Skeleton className="aspect-square w-full rounded-[20px]" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        flush
        message={error}
        onRetry={() => window.location.reload()}
      />
    );
  }

  return (
    <MotionPage className="glass-panel flex-1 overflow-hidden">
      <header className="flex flex-wrap items-end justify-between gap-3 px-4 pt-4 pb-4 md:px-6 md:pt-6 md:pb-5">
        <div className="space-y-1">
          <p className="text-[10px] font-extrabold tracking-[1.7px] text-[var(--orange)] uppercase">
            Campus communities
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">
            Clubs
          </h1>
          <p className="text-sm text-[var(--muted)]">
            Explore campus clubs, updates, and club-only posts.
          </p>
        </div>

        {isAdmin && (
          <Link
            href="/admin/clubs"
            className="orange-create-btn inline-flex min-h-[44px] items-center gap-1.5 rounded-[14px] px-4 py-2 text-sm font-extrabold transition-all duration-150 hover:brightness-105"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Create club</span>
          </Link>
        )}
      </header>

      {clubs.length === 0 ? (
        <div className="flush-stack">
          <EmptyState
            flush
            title="No clubs yet"
            description={
              isAdmin
                ? "Create the first campus club to get started."
                : "Admins can create clubs from the admin dashboard."
            }
            actionLabel={isAdmin ? "Create club" : "Back to Home"}
            actionHref={isAdmin ? "/admin/clubs" : "/"}
            icon={<Users className="h-5 w-5" aria-hidden="true" />}
          />
        </div>
      ) : (
        <ul className="clubs-flush-grid grid grid-cols-2 gap-0 sm:grid-cols-3">
          {clubs.map((club) => (
            <li key={club.id}>
              <ClubCard
                flush
                name={club.name}
                emoji={club.emoji}
                tagline={club.tagline}
                imageUrl={club.image_url}
                textColor={club.text_color}
                href={`/clubs/${club.slug}`}
              />
            </li>
          ))}
        </ul>
      )}
    </MotionPage>
  );
}
