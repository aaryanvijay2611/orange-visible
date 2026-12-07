// Client-rendered shared layout for all signed-in pages (excludes /login, /onboarding, and /rules).
"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  fetchCurrentProfileClient,
  fetchCurrentThemePreferencesClient,
  fetchUnreadOfficialCountClient,
} from "@/lib/posts/client-queries";
import { isOnboardingComplete } from "@/lib/auth/onboarding-check";
import { subscribeProfileAvatarUpdated } from "@/lib/auth/profile-events";
import { signOut } from "@/lib/auth/actions";
import type { Profile } from "@/types/database";
import { AppShell } from "@/components/shell/app-shell";
import { useTheme } from "@/components/theme/theme-provider";
import { ErrorState } from "@/components/ui";

export default function AppLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { hydrateUserPreferences } = useTheme();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadShell() {
      try {
        const current = await fetchCurrentProfileClient();
        if (!active) return;

        if (!current) {
          router.replace("/onboarding");
          return;
        }
        if (!isOnboardingComplete(current)) {
          router.replace("/onboarding");
          return;
        }

        const [count, serverThemePrefs] = await Promise.all([
          fetchUnreadOfficialCountClient(current.last_seen_official_at),
          fetchCurrentThemePreferencesClient(current.id),
        ]);
        if (!active) return;

        hydrateUserPreferences(current.id, serverThemePrefs);
        setProfile(current);
        setUnreadCount(count);
        setReady(true);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Could not load your session."
        );
      }
    }
    loadShell();
    const unsubscribe = subscribeProfileAvatarUpdated((nextAvatarUrl) => {
      setProfile((prev) =>
        prev ? { ...prev, avatar_url: nextAvatarUrl } : prev
      );
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [hydrateUserPreferences, router]);

  if (error) {
    return (
      <div className="mx-auto max-w-md space-y-4 px-4 py-12">
        <ErrorState title="Session error" message={error} />
        <form action={signOut} className="flex justify-center">
          <button
            type="submit"
            className="min-h-[44px] rounded-xl border border-line px-4 py-2 text-sm font-medium text-ink"
          >
            Sign out
          </button>
        </form>
      </div>
    );
  }

  const shellProfile = profile
    ? {
        full_name: profile.full_name,
        email: profile.email,
        role: profile.role,
        avatar_url: profile.avatar_url,
      }
    : {
        full_name: "",
        email: "",
        role: "student" as const,
        avatar_url: null,
      };

  return (
    <AppShell profile={shellProfile} unreadOfficialCount={ready ? unreadCount : 0}>
      {children}
    </AppShell>
  );
}
