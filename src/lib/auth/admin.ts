// Shared server-side admin guard used by every /admin page and admin server action.
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getCurrentProfile } from "@/lib/auth/profile";
import type { Profile } from "@/types/database";

/**
 * Guards /admin pages on the server: renders notFound() for anyone whose role is not 'admin'.
 */
export async function requireAdminPage(): Promise<Profile> {
  await connection();
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== "admin") {
    notFound();
  }
  return profile;
}

/**
 * Guards admin server actions: returns the admin profile or an unauthorized error.
 */
export async function requireAdminAction(): Promise<
  { profile: Profile; error: null } | { profile: null; error: string }
> {
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== "admin") {
    return { profile: null, error: "Only administrators can perform this action." };
  }
  return { profile, error: null };
}
