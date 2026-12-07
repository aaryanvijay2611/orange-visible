// Client UI for /admin/reports: open reports grouped by post (Dismiss/Hide/Remove) + resolved view.
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Flag } from "lucide-react";
import { resolveReportsForPost } from "@/app/(app)/admin/actions";
import type { PostCategory, PostStatus } from "@/types/database";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Dialog,
  EmptyState,
  useToast,
} from "@/components/ui";

export interface ReportGroupItem {
  postId: string;
  postTitle: string;
  postBody: string;
  postStatus: PostStatus;
  postCategory: PostCategory;
  latestReportAt: string;
  reports: Array<{
    id: string;
    reason: string;
    reporterName: string;
    reporterAvatarUrl: string | null;
    createdAt: string;
  }>;
}

export interface ReportsClientProps {
  openGroups: ReportGroupItem[];
  resolvedGroups: ReportGroupItem[];
}

export function ReportsClient({
  openGroups,
  resolvedGroups,
}: ReportsClientProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [view, setView] = useState<"open" | "resolved">("open");
  const [pendingAction, setPendingAction] = useState<{
    postId: string;
    postTitle: string;
    decision: "dismiss" | "hide" | "remove";
  } | null>(null);
  const [isWorking, setIsWorking] = useState(false);

  const activeList = view === "open" ? openGroups : resolvedGroups;

  async function handleConfirm() {
    if (!pendingAction) return;
    setIsWorking(true);
    try {
      const result = await resolveReportsForPost(
        pendingAction.postId,
        pendingAction.decision
      );
      if (result.error) {
        showToast(result.error, "error");
        return;
      }

      const labels = {
        dismiss: "Reports dismissed.",
        hide: "Post hidden and reports resolved.",
        remove: "Post removed and reports resolved.",
      } as const;
      showToast(labels[pendingAction.decision], "success");
      setPendingAction(null);
      router.refresh();
    } catch {
      showToast("Could not process report action.", "error");
    } finally {
      setIsWorking(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 px-4 md:px-6">
        <Button
          variant={view === "open" ? "primary" : "secondary"}
          onClick={() => setView("open")}
        >
          Open ({openGroups.length})
        </Button>
        <Button
          variant={view === "resolved" ? "primary" : "secondary"}
          onClick={() => setView("resolved")}
        >
          Resolved ({resolvedGroups.length})
        </Button>
      </div>

      {activeList.length === 0 ? (
        <div className="flush-stack">
          <EmptyState
            flush
            title={
              view === "open" ? "No open reports" : "No resolved reports yet"
            }
            description={
              view === "open"
                ? "Everything looks clean right now."
                : "Resolved reports will appear here."
            }
            icon={<Flag className="h-5 w-5" aria-hidden="true" />}
          />
        </div>
      ) : (
        <div className="flush-stack">
          {activeList.map((group) => (
            <Card flush key={group.postId} className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="official">
                      {group.reports.length}{" "}
                      {group.reports.length === 1 ? "report" : "reports"}
                    </Badge>
                    <Badge variant="neutral">{group.postCategory}</Badge>
                    <Badge variant="role">Status: {group.postStatus}</Badge>
                  </div>
                  <h2 className="text-base font-semibold text-ink">
                    {group.postTitle}
                  </h2>
                  {group.postBody && (
                    <p className="line-clamp-2 text-sm text-muted">
                      {group.postBody}
                    </p>
                  )}
                </div>

                {view === "open" && (
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="secondary"
                      onClick={() =>
                        setPendingAction({
                          postId: group.postId,
                          postTitle: group.postTitle,
                          decision: "dismiss",
                        })
                      }
                    >
                      Dismiss
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() =>
                        setPendingAction({
                          postId: group.postId,
                          postTitle: group.postTitle,
                          decision: "hide",
                        })
                      }
                    >
                      Hide
                    </Button>
                    <Button
                      variant="danger"
                      onClick={() =>
                        setPendingAction({
                          postId: group.postId,
                          postTitle: group.postTitle,
                          decision: "remove",
                        })
                      }
                    >
                      Remove
                    </Button>
                  </div>
                )}
              </div>

              <ul className="space-y-1.5 border-t border-line pt-3">
                {group.reports.map((rep) => (
                  <li key={rep.id} className="flex items-center gap-2 text-xs text-ink">
                    <Avatar
                      name={rep.reporterName}
                      src={rep.reporterAvatarUrl}
                      size="xs"
                      className="h-5 w-5 text-[9px]"
                    />
                    <span className="min-w-0">
                      <span className="font-semibold">{rep.reporterName}:</span>{" "}
                      <span className="text-muted">{rep.reason}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={Boolean(pendingAction)}
        onClose={() => !isWorking && setPendingAction(null)}
        title="Confirm moderation action"
        description={
          pendingAction
            ? `${pendingAction.decision.toUpperCase()} — "${pendingAction.postTitle}"?`
            : undefined
        }
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button
            variant="secondary"
            onClick={() => setPendingAction(null)}
            disabled={isWorking}
          >
            Cancel
          </Button>
          <Button
            variant={pendingAction?.decision === "remove" ? "danger" : "primary"}
            isLoading={isWorking}
            onClick={handleConfirm}
          >
            Confirm
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
