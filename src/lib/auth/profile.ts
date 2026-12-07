// Server-side helpers for loading and validating the current signed-in user's profile.
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";

/**
 * Returns the current signed-in user's profile on the server, or null if signed out.
 */
export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data, error } = await supabase
    .from("profiles")
    .select(
      "id, full_name, email, role, bio, interests, avatar_url, last_seen_official_at, rules_accepted_at, created_at"
    )
    .eq("id", user.id)
    .single();

  if (error || !data) {
    return null;
  }

  return data as Profile;
}

/**
 * Returns true when the user has completed required onboarding fields.
 */
export function isOnboardingComplete(
  profile: Pick<Profile, "full_name" | "rules_accepted_at"> | null
): boolean {
  if (!profile) {
    return false;
  }
  return profile.full_name.trim().length >= 2 && Boolean(profile.rules_accepted_at);
}

/**
 * Server guard for protected pages: redirects to /login or /onboarding when needed.
 */
export async function requireOnboardedProfile(): Promise<Profile> {
  const profile = await getCurrentProfile();
  if (!profile) {
    redirect("/login");
  }
  if (!isOnboardingComplete(profile)) {
    redirect("/onboarding");
  }
  return profile;
}
