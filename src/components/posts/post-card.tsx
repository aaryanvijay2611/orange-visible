// Memoized PostCard component with clickable image preview, double-click upvote popup, Delete, and Report.
"use client";

import { memo, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowBigUp,
  Expand,
  ExternalLink,
  Flag,
  MoreHorizontal,
  Pin,
  Trash2,
} from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import type { PostCategory, PostWithRelations, Role } from "@/types/database";
import {
  CATEGORY_LABELS,
  formatFullDateTime,
  formatRelativeTime,
} from "@/lib/posts/format";
import { deletePost } from "@/app/(app)/create/actions";
import { moderatePost, togglePostPin } from "@/app/(app)/admin/actions";
import { submitReport } from "@/lib/posts/report-actions";
import {
  REPORT_REASONS,
  type ReportReason,
} from "@/lib/posts/report-constants";
import {
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_TAP,
  POPOVER_VARIANTS,
} from "@/lib/motion/tokens";
import { SmoothImage } from "@/components/motion/primitives";
import {
  LikeButton,
  type LikeButtonHandle,
} from "@/components/posts/like-button";
import {
  Avatar,
  Badge,
  type BadgeVariant,
  Button,
  Card,
  Dialog,
  ImagePreviewDialog,
  Select,
  useToast,
} from "@/components/ui";

const CATEGORY_BADGE_VARIANTS: Record<PostCategory, BadgeVariant> = {
  official: "official",
  project: "project",
  creative: "creative",
  research: "research",
  campus: "campus",
  fun: "campus",
};

export interface PostCardProps {
  post: PostWithRelations;
  currentUserId?: string;
  currentUserRole?: Role;
  onDeleted?: (postId: string) => void;
  flush?: boolean;
}

const LONG_BODY_THRESHOLD = 240;

function formatShortUpperDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
  })
    .format(new Date(isoDate))
    .toUpperCase();
}

function isDoubleClickIgnoredTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  // Post images support both single-click preview and double-click upvote.
  if (target.closest("[data-post-image='true']")) return false;
  return Boolean(
    target.closest(
      "a, button, input, select, textarea, [role='menu'], [role='menuitem']"
    )
  );
}

/** Instagram-style animated upvote burst shown on double-click / double-tap. */
function UpvotePopOverlay({ burstKey }: { burstKey: number }) {
  return (
    <m.div
      key={burstKey}
      aria-hidden="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.1 } }}
      className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-hidden"
    >
      <m.div
        initial={{ opacity: 0, scale: 0.35, y: 14 }}
        animate={{
          opacity: [0, 1, 1, 0],
          scale: [0.35, 1.18, 0.96, 1.08],
          y: [14, -4, 0, -10],
        }}
        transition={{
          duration: 0.65,
          times: [0, 0.24, 0.55, 1],
          ease: [0.22, 1, 0.36, 1],
        }}
        className="relative flex items-center justify-center"
      >
        <m.span
          initial={{ opacity: 0.65, scale: 0.5 }}
          animate={{ opacity: 0, scale: 1.75 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="absolute h-24 w-24 rounded-full bg-[radial-gradient(circle,var(--primary-soft)_0%,transparent_70%)]"
        />
        <ArrowBigUp
          className="relative h-20 w-20 text-[var(--orange)] drop-shadow-[0_12px_28px_rgba(231,131,61,0.55)] sm:h-24 sm:w-24"
          fill="currentColor"
          stroke="#fff8f0"
          strokeWidth={1.4}
        />
      </m.div>
    </m.div>
  );
}

export const PostCard = memo(function PostCard({
  post,
  currentUserId,
  currentUserRole,
  onDeleted,
  flush = false,
}: PostCardProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const likeButtonRef = useRef<LikeButtonHandle>(null);
  const [expanded, setExpanded] = useState(false);
  const [imagePreviewOpen, setImagePreviewOpen] = useState(false);
  const [upvoteBurst, setUpvoteBurst] = useState<{
    key: number;
    target: "image" | "card";
  } | null>(null);
  const previewTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const burstTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTapRef = useRef<{ time: number; x: number; y: number } | null>(null);
  const lastDoubleLikeAtRef = useRef<number>(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isPinned, setIsPinned] = useState(post.is_pinned);
  const [isTogglingPin, setIsTogglingPin] = useState(false);
  const [adminRemoveOpen, setAdminRemoveOpen] = useState(false);
  const [isAdminRemoving, setIsAdminRemoving] = useState(false);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState<ReportReason>("Inappropriate");
  const [reportNote, setReportNote] = useState("");
  const [reportError, setReportError] = useState<string | null>(null);
  const [isReporting, setIsReporting] = useState(false);

  useEffect(() => {
    return () => {
      if (previewTimerRef.current) clearTimeout(previewTimerRef.current);
      if (burstTimerRef.current) clearTimeout(burstTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    function handleOutsideClick(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleEscape);
    return () => {
      window.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  const isOwner = Boolean(currentUserId && currentUserId === post.author_id);
  const isAdmin = currentUserRole === "admin";
  const canReport = Boolean(
    currentUserId && !isOwner && post.status === "live"
  );
  const isRetracted = post.status === "retracted";
  const isClubPost = Boolean(!post.is_official && post.as_club && post.club);
  const displayName = isClubPost
    ? post.club?.name ?? "Campus Club"
    : post.author?.full_name || "Campus Member";
  const authorRole = post.author?.role;

  const cardVariant = post.is_official
    ? "official"
    : post.category === "fun"
      ? "fun"
      : "default";

  const isLongBody = post.body.length > LONG_BODY_THRESHOLD;
  const visibleBody =
    isLongBody && !expanded
      ? `${post.body.slice(0, LONG_BODY_THRESHOLD).trimEnd()}...`
      : post.body;

  const roleLabel = isClubPost
    ? "Club"
    : authorRole === "faculty"
      ? "Faculty announcement"
      : authorRole === "admin"
        ? "Admin notice"
        : "Student";

  async function handleConfirmDelete() {
    setIsDeleting(true);
    try {
      const result = await deletePost(post.id);
      if (result.error) {
        showToast(result.error, "error");
        return;
      }
      setConfirmOpen(false);
      showToast("Post deleted.", "success");
      onDeleted?.(post.id);
      router.refresh();
    } catch {
      showToast("Could not delete this post.", "error");
    } finally {
      setIsDeleting(false);
    }
  }

  async function handleTogglePin() {
    if (isTogglingPin) return;
    const nextPinned = !isPinned;
    setIsTogglingPin(true);
    setMenuOpen(false);
    try {
      const result = await togglePostPin(post.id, nextPinned);
      if (result.error) {
        showToast(result.error, "error");
        return;
      }
      setIsPinned(nextPinned);
      showToast(nextPinned ? "Post pinned." : "Post unpinned.", "success");
      router.refresh();
    } catch {
      showToast("Could not update pin state.", "error");
    } finally {
      setIsTogglingPin(false);
    }
  }

  async function handleAdminRemove() {
    setIsAdminRemoving(true);
    try {
      const result = await moderatePost(post.id, "remove");
      if (result.error) {
        showToast(result.error, "error");
        return;
      }
      setAdminRemoveOpen(false);
      showToast("Post removed.", "success");
      onDeleted?.(post.id);
      router.refresh();
    } catch {
      showToast("Could not remove this post.", "error");
    } finally {
      setIsAdminRemoving(false);
    }
  }

  async function handleSubmitReport(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setReportError(null);
    setIsReporting(true);

    try {
      const result = await submitReport({
        postId: post.id,
        reason: reportReason,
        note: reportNote,
      });

      if (result.error) {
        setReportError(result.error);
        return;
      }

      setReportOpen(false);
      setReportNote("");
      showToast("Thanks, we will review it.", "success");
    } catch {
      setReportError("Could not submit your report right now.");
    } finally {
      setIsReporting(false);
    }
  }

  function cancelPreviewTimer() {
    if (previewTimerRef.current) {
      clearTimeout(previewTimerRef.current);
      previewTimerRef.current = null;
    }
  }

  function triggerDoubleClickUpvote(targetElement: EventTarget | null) {
    cancelPreviewTimer();
    lastDoubleLikeAtRef.current = Date.now();
    likeButtonRef.current?.upvoteOnly();

    if (post.status !== "live") return;

    const onImage = Boolean(
      targetElement instanceof Element &&
        targetElement.closest("[data-post-image='true']")
    );

    if (burstTimerRef.current) {
      clearTimeout(burstTimerRef.current);
    }
    setUpvoteBurst((prev) => ({
      key: (prev?.key ?? 0) + 1,
      target: onImage ? "image" : "card",
    }));
    burstTimerRef.current = setTimeout(() => {
      setUpvoteBurst(null);
    }, 680);
  }

  function handleCardDoubleClick(event: React.MouseEvent<HTMLDivElement>) {
    if (isDoubleClickIgnoredTarget(event.target)) return;
    if (Date.now() - lastDoubleLikeAtRef.current < 400) return;
    triggerDoubleClickUpvote(event.target);
  }

  function handleCardPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "touch") return;
    if (isDoubleClickIgnoredTarget(event.target)) return;

    const now = Date.now();
    const prev = lastTapRef.current;
    if (
      prev &&
      now - prev.time < 300 &&
      Math.hypot(event.clientX - prev.x, event.clientY - prev.y) < 36
    ) {
      lastTapRef.current = null;
      triggerDoubleClickUpvote(event.target);
    } else {
      lastTapRef.current = { time: now, x: event.clientX, y: event.clientY };
    }
  }

  function handleImageClick(event: React.MouseEvent<HTMLButtonElement>) {
    if (!post.image_url) return;
    // Keyboard activation opens preview immediately without double-click delay.
    if (event.detail === 0) {
      setImagePreviewOpen(true);
      return;
    }
    if (Date.now() - lastDoubleLikeAtRef.current < 400 || event.detail >= 2) {
      cancelPreviewTimer();
      return;
    }
    cancelPreviewTimer();
    previewTimerRef.current = setTimeout(() => {
      previewTimerRef.current = null;
      setImagePreviewOpen(true);
    }, 240);
  }

  return (
    <>
      <Card
        variant={cardVariant}
        flush={flush}
        onDoubleClick={handleCardDoubleClick}
        onPointerUp={handleCardPointerUp}
        className="relative touch-manipulation space-y-3.5 hover:border-[var(--line-hover)] hover:bg-[var(--surface-hover)]"
      >
        <AnimatePresence>
          {upvoteBurst?.target === "card" && (
            <UpvotePopOverlay key={upvoteBurst.key} burstKey={upvoteBurst.key} />
          )}
        </AnimatePresence>
        <header className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar
              name={displayName}
              src={isClubPost ? null : post.author?.avatar_url}
              size="md"
              shape="rounded"
              tone={post.is_official || authorRole === "faculty" || authorRole === "admin" ? "orange" : "default"}
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {isClubPost && post.club?.slug ? (
                  <Link
                    href={`/clubs/${post.club.slug}`}
                    className="inline-flex items-center gap-1.5 truncate text-[13px] font-extrabold text-[var(--text)] hover:underline"
                  >
                    <span className="truncate">{displayName}</span>
                    <Badge variant="club">Club</Badge>
                  </Link>
                ) : (
                  <span className="truncate text-[13px] font-extrabold text-[var(--text)]">
                    {displayName}
                  </span>
                )}
                {post.is_official && !isRetracted && (
                  <Badge variant="official">Official</Badge>
                )}
                {!isClubPost && !post.is_official && authorRole === "faculty" && (
                  <Badge variant="faculty">Faculty</Badge>
                )}
                {!isClubPost && !post.is_official && authorRole === "admin" && (
                  <Badge variant="admin">Admin</Badge>
                )}
                {!post.is_official && !isClubPost && (
                  <Badge variant={CATEGORY_BADGE_VARIANTS[post.category]}>
                    {CATEGORY_LABELS[post.category]}
                  </Badge>
                )}
                {isClubPost && (
                  <Badge variant="neutral">{CATEGORY_LABELS[post.category]}</Badge>
                )}
                {isPinned && (
                  <span
                    title="Pinned post"
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--pill-orange-border)] bg-[var(--pill-orange-bg)] px-2 py-0.5 text-[10px] font-bold text-[var(--pill-orange-text)]"
                  >
                    <Pin className="h-3 w-3" aria-hidden="true" />
                    <span>Pinned</span>
                  </span>
                )}
                {isRetracted && <Badge variant="retracted">Retracted</Badge>}
              </div>
              <p className="mt-0.5 text-[11px] text-[var(--muted-2)]">
                {formatRelativeTime(post.created_at)} · {roleLabel}
                {post.is_official && (
                  <span> · {formatFullDateTime(post.created_at)}</span>
                )}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <span className="hidden text-[10px] font-bold tracking-wider text-[var(--muted-2)] sm:inline">
              {formatShortUpperDate(post.created_at)}
            </span>

            {(isOwner || canReport || isAdmin) && (
              <div ref={menuRef} className="relative">
                <m.button
                  type="button"
                  whileTap={MOTION_TAP}
                  aria-label="Post options"
                  aria-expanded={menuOpen}
                  onClick={() => setMenuOpen((prev) => !prev)}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[12px] text-[var(--muted)] transition-colors duration-150 hover:bg-[var(--panel-soft)] hover:text-[var(--text)]"
                >
                  <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
                </m.button>
                <AnimatePresence>
                  {menuOpen && (
                    <m.div
                      key="post-options-menu"
                      role="menu"
                      variants={POPOVER_VARIANTS}
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      className="origin-top-right absolute right-0 z-20 mt-1 w-40 rounded-[14px] border border-[var(--line-strong)] bg-[var(--modal-bg)] p-1 shadow-[var(--shadow)]"
                    >
                      {isAdmin && (
                        <button
                          type="button"
                          role="menuitem"
                          disabled={isTogglingPin}
                          onClick={handleTogglePin}
                          className="flex min-h-[44px] w-full items-center gap-2 rounded-[10px] px-3 py-2 text-left text-sm font-medium text-[var(--text)] transition-colors duration-150 hover:bg-[var(--panel-soft)] disabled:opacity-50"
                        >
                          <Pin className="h-4 w-4" aria-hidden="true" />
                          <span>{isPinned ? "Unpin post" : "Pin post"}</span>
                        </button>
                      )}
                      {isOwner && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setMenuOpen(false);
                            setConfirmOpen(true);
                          }}
                          className="flex min-h-[44px] w-full items-center gap-2 rounded-[10px] px-3 py-2 text-left text-sm font-medium text-[var(--color-danger)] transition-colors duration-150 hover:bg-[var(--panel-soft)]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                          <span>Delete post</span>
                        </button>
                      )}
                      {isAdmin && !isOwner && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setMenuOpen(false);
                            setAdminRemoveOpen(true);
                          }}
                          className="flex min-h-[44px] w-full items-center gap-2 rounded-[10px] px-3 py-2 text-left text-sm font-medium text-[var(--color-danger)] transition-colors duration-150 hover:bg-[var(--panel-soft)]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                          <span>Remove post</span>
                        </button>
                      )}
                      {canReport && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setMenuOpen(false);
                            setReportError(null);
                            setReportOpen(true);
                          }}
                          className="flex min-h-[44px] w-full items-center gap-2 rounded-[10px] px-3 py-2 text-left text-sm font-medium text-[var(--text)] transition-colors duration-150 hover:bg-[var(--panel-soft)]"
                        >
                          <Flag className="h-4 w-4" aria-hidden="true" />
                          <span>Report</span>
                        </button>
                      )}
                    </m.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        </header>

        <div className="space-y-2.5">
          <h2
            className={`text-[15px] font-bold leading-snug tracking-[-0.2px] text-[var(--text)] ${
              isRetracted ? "line-through text-[var(--muted)]" : ""
            }`}
          >
            {post.title}
          </h2>

          {isRetracted ? (
            <p className="rounded-[12px] border border-[var(--line)] bg-[var(--panel-soft)] px-3.5 py-2.5 text-sm italic text-[var(--muted)]">
              This notice was withdrawn by the ORANGE team
            </p>
          ) : (
            <>
              {post.body && (
                <div className="space-y-1">
                  <AnimatePresence mode="wait" initial={false}>
                    <m.p
                      key={expanded ? "expanded" : "collapsed"}
                      initial={{ opacity: 0.75 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0.75 }}
                      transition={{
                        duration: MOTION_DURATION.instant,
                        ease: MOTION_EASE.standard,
                      }}
                      className="whitespace-pre-line text-[13px] leading-[1.65] text-[var(--muted)]"
                    >
                      {visibleBody}
                    </m.p>
                  </AnimatePresence>
                  {isLongBody && (
                    <m.button
                      type="button"
                      whileTap={MOTION_TAP}
                      onClick={() => setExpanded((prev) => !prev)}
                      className="inline-flex min-h-[44px] items-center text-xs font-bold text-[var(--color-accent-text)] hover:underline"
                    >
                      {expanded ? "Show less" : "Read more"}
                    </m.button>
                  )}
                </div>
              )}

              {post.image_url && (
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[14px] border border-[var(--line)] bg-[var(--panel-soft)]">
                  <button
                    type="button"
                    data-post-image="true"
                    onClick={handleImageClick}
                    aria-label={`Open image preview for ${post.title}`}
                    className="group relative block h-full w-full cursor-zoom-in focus-visible:outline-none"
                  >
                    <SmoothImage
                      src={post.image_url}
                      alt={`Image for ${post.title}`}
                      fill
                      sizes="(max-width: 768px) 100vw, 672px"
                      className="object-cover transition-transform duration-200 group-hover:scale-[1.015]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-2.5 bottom-2.5 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-[var(--media-overlay-bg)] text-white opacity-0 backdrop-blur-md transition-opacity duration-150 group-hover:opacity-100"
                    >
                      <Expand className="h-3.5 w-3.5" />
                    </span>
                  </button>
                  <AnimatePresence>
                    {upvoteBurst?.target === "image" && (
                      <UpvotePopOverlay
                        key={upvoteBurst.key}
                        burstKey={upvoteBurst.key}
                      />
                    )}
                  </AnimatePresence>
                </div>
              )}

              {post.link_url && (
                <div className="pt-0.5">
                  <m.div whileTap={MOTION_TAP} className="inline-block">
                    <a
                      href={post.link_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-semibold text-[var(--color-accent-text)] hover:underline"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Open link</span>
                    </a>
                  </m.div>
                </div>
              )}
            </>
          )}
        </div>

        <footer className="flex items-center justify-between gap-2 border-t border-[var(--line)] pt-3">
          <LikeButton
            ref={likeButtonRef}
            postId={post.id}
            initialLiked={Boolean(post.viewer_has_liked)}
            initialCount={post.like_count ?? 0}
            isPostLive={post.status === "live"}
          />

          <div className="flex items-center gap-2">
            {canReport && post.category === "fun" && (
              <m.button
                type="button"
                whileTap={MOTION_TAP}
                onClick={() => {
                  setReportError(null);
                  setReportOpen(true);
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] px-3 py-1.5 text-xs font-medium text-[var(--muted)] transition-colors duration-150 hover:bg-[var(--panel-soft)] hover:text-[var(--text)]"
              >
                <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Report</span>
              </m.button>
            )}
            <span className="text-[10px] font-extrabold tracking-[0.6px] text-[var(--muted-2)] uppercase">
              {post.is_official
                ? "Official update"
                : isClubPost
                  ? "Club update"
                  : `${CATEGORY_LABELS[post.category]}`}
            </span>
          </div>
        </footer>
      </Card>

      <Dialog
        open={confirmOpen}
        onClose={() => !isDeleting && setConfirmOpen(false)}
        title="Delete post?"
        description="This permanently removes your post and cannot be undone."
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button
            variant="secondary"
            onClick={() => setConfirmOpen(false)}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            isLoading={isDeleting}
            onClick={handleConfirmDelete}
          >
            Delete
          </Button>
        </div>
      </Dialog>

      <Dialog
        open={adminRemoveOpen}
        onClose={() => !isAdminRemoving && setAdminRemoveOpen(false)}
        title="Remove post?"
        description="This hides the post from all feeds as removed by an administrator."
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button
            variant="secondary"
            onClick={() => setAdminRemoveOpen(false)}
            disabled={isAdminRemoving}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            isLoading={isAdminRemoving}
            onClick={handleAdminRemove}
          >
            Remove
          </Button>
        </div>
      </Dialog>

      <Dialog
        open={reportOpen}
        onClose={() => !isReporting && setReportOpen(false)}
        title="Report post"
        description="Let moderators know why this post should be reviewed."
      >
        <form onSubmit={handleSubmitReport} className="space-y-4">
          <Select
            label="Reason"
            value={reportReason}
            disabled={isReporting}
            onChange={(e) => setReportReason(e.target.value as ReportReason)}
            options={REPORT_REASONS.map((r) => ({ value: r, label: r }))}
          />

          <div className="space-y-1.5">
            <label
              htmlFor={`report-note-${post.id}`}
              className="block text-xs font-bold text-[var(--muted)]"
            >
              Additional note{" "}
              <span className="font-normal text-[var(--muted-2)]">(optional)</span>
            </label>
            <textarea
              id={`report-note-${post.id}`}
              rows={3}
              maxLength={350}
              value={reportNote}
              onChange={(e) => setReportNote(e.target.value)}
              disabled={isReporting}
              placeholder="Any helpful context for moderators..."
              className="w-full rounded-[12px] border border-[var(--line-strong)] bg-[var(--field-bg)] px-3.5 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--muted-2)] focus:border-[var(--orange)] focus:shadow-[0_0_0_3px_var(--focus-ring-soft)] focus:outline-none disabled:opacity-60"
            />
          </div>

          {reportError && (
            <p
              role="alert"
              className="rounded-[12px] border border-[var(--pill-orange-border)] bg-[var(--pill-orange-bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
            >
              {reportError}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <Button
              variant="secondary"
              onClick={() => setReportOpen(false)}
              disabled={isReporting}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={isReporting}>
              Submit report
            </Button>
          </div>
        </form>
      </Dialog>

      <ImagePreviewDialog
        open={imagePreviewOpen}
        onClose={() => setImagePreviewOpen(false)}
        src={post.image_url}
        alt={`Image for ${post.title}`}
        title={post.title}
      />
    </>
  );
});
