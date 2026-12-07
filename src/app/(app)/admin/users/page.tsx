// Server-guarded /admin/users page loading all profiles for role management.
import { requireAdminPage } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";
import { UsersClient, type AdminUserRow } from "./users-client";

export const instant = false;

export default async function AdminUsersPage() {
  const admin = await requireAdminPage();
  const supabase = await createClient();

  const { data } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, avatar_url, created_at")
    .order("created_at", { ascending: false });

  return (
    <UsersClient
      initialUsers={(data ?? []) as AdminUserRow[]}
      currentAdminId={admin.id}
    />
  );
}
