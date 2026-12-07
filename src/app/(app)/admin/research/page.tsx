// Server-guarded /admin/research page reusing ResearchManager.
import { requireAdminPage } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";
import type { ResearchPaper } from "@/types/database";
import { ResearchManager } from "@/components/research/research-manager";

export const instant = false;

export default async function AdminResearchPage() {
  await requireAdminPage();
  const supabase = await createClient();

  const { data } = await supabase
    .from("research_papers")
    .select(
      "id, title, authors, year, category, summary, link_url, created_by, created_at"
    )
    .order("created_at", { ascending: false });

  return (
    <ResearchManager
      initialPapers={(data ?? []) as ResearchPaper[]}
      canManage={true}
      flush
    />
  );
}
