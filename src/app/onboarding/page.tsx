// Client-rendered onboarding page for setting full name, bio, interests, and accepting rules.
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchCurrentProfileClient } from "@/lib/posts/client-queries";
import { isOnboardingComplete } from "@/lib/auth/onboarding-check";
import { signOut } from "@/lib/auth/actions";
import type { Profile } from "@/types/database";
import { OnboardingForm } from "./onboarding-form";

export default function OnboardingPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const current = await fetchCurrentProfileClient();
        if (!active) return;

        if (!current) {
          setError(
            "Your user profile row was not found in public.profiles. If you created this user before running database migrations 0001–0005, run the profile backfill SQL in Supabase."
          );
          setLoading(false);
          return;
        }
        if (isOnboardingComplete(current)) {
          router.replace("/");
          return;
        }
        setProfile(current);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Could not load your profile. Check your connection and Supabase setup."
        );
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [router]);

  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-5 py-10">
      {loading ? (
        <div className="glass-panel rounded-[24px] p-6 text-sm text-[var(--muted)]">
          Loading onboarding...
        </div>
      ) : error || !profile ? (
        <section className="glass-panel space-y-4 rounded-[24px] p-6">
          <h1 className="text-lg font-bold text-[var(--text)]">
            Could not load onboarding
          </h1>
          <p className="text-sm text-[var(--muted)]">
            {error ?? "Profile could not be loaded."}
          </p>
          <form action={signOut}>
            <button
              type="submit"
              className="orange-create-btn min-h-[44px] rounded-[14px] px-4 py-2 text-sm font-extrabold"
            >
              Sign out
            </button>
          </form>
        </section>
      ) : (
        <section className="glass-panel rounded-[26px] p-6 sm:p-7">
          <header className="mb-6 flex items-start justify-between gap-4">
            <div className="space-y-1">
              <span className="inline-block rounded-full border border-[var(--pill-orange-border)] bg-[var(--pill-orange-bg)] px-3 py-1 text-[10px] font-extrabold tracking-wider text-[var(--pill-orange-text)] uppercase">
                Welcome to ORANGE
              </span>
              <h1 className="pt-1 text-2xl font-bold tracking-tight text-[var(--text)]">
                Set up your profile
              </h1>
              <p className="text-sm text-[var(--muted)]">Signed in as {profile.email}</p>
            </div>

            <form action={signOut}>
              <button
                type="submit"
                className="min-h-[44px] rounded-[12px] border border-[var(--line-strong)] bg-[var(--panel-soft)] px-3 py-2 text-xs font-bold text-[var(--muted)] transition-colors duration-150 hover:text-[var(--text)]"
              >
                Sign out
              </button>
            </form>
          </header>

          <OnboardingForm
            initialFullName={profile.full_name}
            initialBio={profile.bio}
            initialInterests={profile.interests}
          />
        </section>
      )}
    </main>
  );
}
