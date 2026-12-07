// Client UI for /admin/posts: latest 50 posts with status/category filters and moderation actions.
"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText } from "lucide-react";
import { moderatePost, togglePostPin } from "@/app/(app)/admin/actions";
import type {
  PostCategory,
  PostStatus,
  PostWithRelations,
} from "@/types/database";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Dialog,
  EmptyState,
  Select,
  useToast,
} from "@/components/ui";

export interface AdminPostsClientProps {
  initialPosts: PostWithRelations[];
}

export function AdminPostsClient({ initialPosts }: AdminPostsClientProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [posts, setPosts] = useState<PostWithRelations[]>(initialPosts);
  const [statusFilter, setStatusFilter] = useState<"all" | PostStatus>("all");
  const [categoryFilter, setCategoryFilter] = useState<"all" | PostCategory>(
    "all"
  );
  const [pendingAction, setPendingAction] = useState<{
    post: PostWithRelations;
    action: "hide" | "remove" | "restore" | "retract";
  } | null>(null);
  const [isWorking, setIsWorking] = useState(false);

  const filtered = useMemo(() => {
    return posts.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (categoryFilter !== "all" && p.category !== categoryFilter) return false;
      return true;
    });
  }, [posts, statusFilter, categoryFilter]);

  async function handleTogglePin(post: PostWithRelations) {
    const nextPinned = !post.is_pinned;
    const result = await togglePostPin(post.id, nextPinned);
    if (result.error) {
      showToast(result.error, "error");
      return;
    }
    setPosts((prev) =>
      prev.map((p) => (p.id === post.id ? { ...p, is_pinned: nextPinned } : p))
    );
    showToast(nextPinned ? "Post pinned." : "Post unpinned.", "success");
    router.refresh();
  }

  async function handleConfirm() {
    if (!pendingAction) return;
    setIsWorking(true);
    try {
      const result = await moderatePost(
        pendingAction.post.id,
        pendingAction.action
      );
      if (result.error) {
        showToast(result.error, "error");
        return;
      }

      const nextStatusMap: Record<
        "hide" | "remove" | "restore" | "retract",
        PostStatus
      > = {
        hide: "hidden",
        remove: "removed",
        restore: "live",
        retract: "retracted",
      };
      const nextStatus = nextStatusMap[pendingAction.action];

      setPosts((prev) =>
        prev.map((p) =>
          p.id === pendingAction.post.id
            ? {
                ...p,
                status: nextStatus,
                body: nextStatus === "retracted" ? "" : p.body,
                image_url: nextStatus === "retracted" ? null : p.image_url,
              }
            : p
        )
      );
      showToast(`Post marked as ${nextStatus}.`, "success");
      setPendingAction(null);
      router.refresh();
    } catch {
      showToast("Could not update post status.", "error");
    } finally {
      setIsWorking(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid max-w-xl gap-4 px-4 sm:grid-cols-2 md:px-6">
        <Select
          label="Status"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as "all" | PostStatus)
          }
          options={[
            { value: "all", label: "All statuses" },
            { value: "live", label: "Live" },
            { value: "hidden", label: "Hidden" },
            { value: "removed", label: "Removed" },
            { value: "retracted", label: "Retracted" },
          ]}
        />
        <Select
          label="Category"
          value={categoryFilter}
          onChange={(e) =>
            setCategoryFilter(e.target.value as "all" | PostCategory)
          }
          options={[
            { value: "all", label: "All categories" },
            { value: "official", label: "Official" },
            { value: "research", label: "Research" },
            { value: "project", label: "Project" },
            { value: "creative", label: "Creative" },
            { value: "campus", label: "Campus" },
          ]}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="flush-stack">
          <EmptyState
            flush
            title="No matching posts"
            description="Try clearing the status or category filter."
            icon={<FileText className="h-5 w-5" aria-hidden="true" />}
          />
        </div>
      ) : (
        <div className="flush-stack">
          {filtered.map((post) => {
            const destination =
              post.visibility === "home"
                ? "Home"
                : post.visibility === "club"
                  ? `Club: ${post.club?.name ?? "Unknown"}`
                  : `Home + ${post.club?.name ?? "Club"}`;

            return (
              <Card flush key={post.id} className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge
                        variant={
                          post.status === "retracted"
                            ? "retracted"
                            : post.status === "live"
                              ? "club"
                              : "role"
                        }
                      >
                        {post.status}
                      </Badge>
                      {post.is_official && (
                        <Badge variant="official">Official</Badge>
                      )}
                      <Badge variant="neutral">{post.category}</Badge>
                      <Badge variant="neutral">{destination}</Badge>
                    </div>
                    <h2 className="text-base font-semibold text-ink">
                      {post.title}
                    </h2>
                    <div className="flex items-center gap-2 text-xs text-muted">
                      <Avatar
                        name={post.author?.full_name || "Campus Member"}
                        src={
                          !post.is_official && post.as_club
                            ? null
                            : post.author?.avatar_url
                        }
                        size="xs"
                        shape="rounded"
                        className="h-5 w-5 text-[9px]"
                      />
                      <span>
                        Author: {post.author?.full_name || "Campus Member"}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="secondary"
                      onClick={() => handleTogglePin(post)}
                    >
                      {post.is_pinned ? "Unpin" : "Pin"}
                    </Button>
                    {post.status !== "hidden" && (
                      <Button
                        variant="secondary"
                        onClick={() =>
                          setPendingAction({ post, action: "hide" })
                        }
                      >
                        Hide
                      </Button>
                    )}
                    {post.status !== "removed" && (
                      <Button
                        variant="danger"
                        onClick={() =>
                          setPendingAction({ post, action: "remove" })
                        }
                      >
                        Remove
                      </Button>
                    )}
                    {post.status !== "live" && (
                      <Button
                        variant="secondary"
                        onClick={() =>
                          setPendingAction({ post, action: "restore" })
                        }
                      >
                        Restore
                      </Button>
                    )}
                    {post.is_official && post.status !== "retracted" && (
                      <Button
                        variant="secondary"
                        onClick={() =>
                          setPendingAction({ post, action: "retract" })
                        }
                      >
                        Retract
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog
        open={Boolean(pendingAction)}
        onClose={() => !isWorking && setPendingAction(null)}
        title="Confirm post action"
        description={
          pendingAction
            ? `${pendingAction.action.toUpperCase()} — "${pendingAction.post.title}"?`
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
            variant={pendingAction?.action === "remove" ? "danger" : "primary"}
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
