// Server-guarded /admin/clubs page loading clubs, club_admins, and users.
import { requireAdminPage } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";
import {
  ClubsClient,
  type AdminClubAdminUser,
  type AdminClubRow,
} from "./clubs-client";

export const instant = false;

export default async function AdminClubsPage() {
  await requireAdminPage();
  const supabase = await createClient();

  const [clubsRes, clubAdminsRes, usersRes] = await Promise.all([
    supabase
      .from("clubs")
      .select("id, name, slug, description, tagline, image_url, text_color, emoji")
      .order("name", { ascending: true }),
    supabase
      .from("club_admins")
      .select(
        "club_id, user:profiles!club_admins_user_id_fkey(id, full_name, email, role, avatar_url)"
      ),
    supabase
      .from("profiles")
      .select("id, full_name, email, role, avatar_url")
      .order("full_name", { ascending: true }),
  ]);

  const adminsByClub = new Map<string, AdminClubAdminUser[]>();
  for (const row of clubAdminsRes.data ?? []) {
    const u = row.user as unknown as AdminClubAdminUser | null;
    if (!u) continue;
    const list = adminsByClub.get(row.club_id) ?? [];
    list.push(u);
    adminsByClub.set(row.club_id, list);
  }

  const clubs: AdminClubRow[] = (clubsRes.data ?? []).map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    tagline: c.tagline ?? "",
    image_url: c.image_url ?? null,
    text_color: c.text_color ?? "#FFFFFF",
    emoji: c.emoji,
    admins: adminsByClub.get(c.id) ?? [],
  }));

  return (
    <ClubsClient
      initialClubs={clubs}
      allUsers={(usersRes.data ?? []) as AdminClubAdminUser[]}
    />
  );
}
