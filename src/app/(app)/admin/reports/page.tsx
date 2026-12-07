// Server-guarded /admin/reports page loading open and resolved reports grouped by post.
import { requireAdminPage } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";
import type { PostCategory, PostStatus } from "@/types/database";
import { ReportsClient, type ReportGroupItem } from "./reports-client";

export const instant = false;

interface RawReportRow {
  id: string;
  post_id: string;
  reason: string;
  status: "open" | "resolved";
  created_at: string;
  post: {
    id: string;
    title: string;
    body: string;
    status: PostStatus;
    category: PostCategory;
  } | null;
  reporter: {
    id: string;
    full_name: string;
    email: string;
    avatar_url: string | null;
  } | null;
}

function groupReports(rows: RawReportRow[]): ReportGroupItem[] {
  const map = new Map<string, ReportGroupItem>();

  for (const row of rows) {
    if (!row.post) continue;
    const existing = map.get(row.post_id);
    const entry = {
      id: row.id,
      reason: row.reason,
      reporterName:
        row.reporter?.full_name || row.reporter?.email || "Campus Member",
      reporterAvatarUrl: row.reporter?.avatar_url ?? null,
      createdAt: row.created_at,
    };

    if (existing) {
      existing.reports.push(entry);
    } else {
      map.set(row.post_id, {
        postId: row.post.id,
        postTitle: row.post.title,
        postBody: row.post.body,
        postStatus: row.post.status,
        postCategory: row.post.category,
        latestReportAt: row.created_at,
        reports: [entry],
      });
    }
  }

  return Array.from(map.values());
}

export default async function AdminReportsPage() {
  await requireAdminPage();
  const supabase = await createClient();

  const { data } = await supabase
    .from("reports")
    .select(
      `
      id,
      post_id,
      reason,
      status,
      created_at,
      post:posts!reports_post_id_fkey (
        id,
        title,
        body,
        status,
        category
      ),
      reporter:profiles!reports_reporter_id_fkey (
        id,
        full_name,
        email,
        avatar_url
      )
    `
    )
    .order("created_at", { ascending: false });

  const allRows = (data ?? []) as unknown as RawReportRow[];
  const openGroups = groupReports(allRows.filter((r) => r.status === "open"));
  const resolvedGroups = groupReports(
    allRows.filter((r) => r.status === "resolved")
  );

  return <ReportsClient openGroups={openGroups} resolvedGroups={resolvedGroups} />;
}
