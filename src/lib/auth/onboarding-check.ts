// Client-side helper to check if a user has completed onboarding.
import type { Profile } from "@/types/database";

export function isOnboardingComplete(
  profile: Pick<Profile, "full_name" | "rules_accepted_at"> | null
): boolean {
  if (!profile) {
    return false;
  }
  return profile.full_name.trim().length >= 2 && Boolean(profile.rules_accepted_at);
}
