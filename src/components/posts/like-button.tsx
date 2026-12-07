// Optimistic, race-safe Upvote/Like button with per-post intent coalescing, imperative upvoteOnly handle, and rollback.
"use client";

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { ArrowBigUp } from "lucide-react";
import { m } from "motion/react";
import { likePost, unlikePost } from "@/lib/posts/like-actions";
import { MOTION_DURATION, MOTION_EASE, MOTION_TAP } from "@/lib/motion/tokens";
import { useToast } from "@/components/ui";

export interface LikeButtonHandle {
  upvoteOnly: () => void;
}

export interface LikeButtonProps {
  postId: string;
  initialLiked: boolean;
  initialCount: number;
  isPostLive: boolean;
  ref?: Ref<LikeButtonHandle>;
}

interface LikeState {
  liked: boolean;
  count: number;
}

export function LikeButton({
  postId,
  initialLiked,
  initialCount,
  isPostLive,
  ref,
}: LikeButtonProps) {
  const { showToast } = useToast();
  const safeInitialCount = Math.max(0, initialCount);

  const [displayState, setDisplayState] = useState<LikeState>({
    liked: initialLiked,
    count: safeInitialCount,
  });
  const [isSyncing, setIsSyncing] = useState(false);

  const confirmedRef = useRef<LikeState>({
    liked: initialLiked,
    count: safeInitialCount,
  });
  const desiredLikedRef = useRef<boolean>(initialLiked);
  const inFlightRef = useRef<boolean>(false);
  const mountedRef = useRef<boolean>(true);
  const postIdRef = useRef<string>(postId);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Keep local state synchronized with fresh server fetches when idle.
  useEffect(() => {
    const postChanged = postIdRef.current !== postId;
    postIdRef.current = postId;

    if (postChanged || !inFlightRef.current) {
      const next = { liked: initialLiked, count: safeInitialCount };
      confirmedRef.current = next;
      desiredLikedRef.current = initialLiked;
      setDisplayState(next);
    }
  }, [postId, initialLiked, safeInitialCount]);

  async function flushIntent() {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    if (mountedRef.current) {
      setIsSyncing(true);
    }

    try {
      while (desiredLikedRef.current !== confirmedRef.current.liked) {
        const targetLiked = desiredLikedRef.current;
        const result = targetLiked
          ? await likePost(postId)
          : await unlikePost(postId);

        if (result.error) {
          desiredLikedRef.current = confirmedRef.current.liked;
          if (mountedRef.current) {
            setDisplayState(confirmedRef.current);
            showToast(result.error, "error");
          }
          break;
        }

        const serverState: LikeState = {
          liked: result.liked ?? targetLiked,
          count: Math.max(0, result.likeCount ?? confirmedRef.current.count),
        };
        confirmedRef.current = serverState;

        if (mountedRef.current && desiredLikedRef.current === serverState.liked) {
          setDisplayState(serverState);
        }
      }
    } catch {
      desiredLikedRef.current = confirmedRef.current.liked;
      if (mountedRef.current) {
        setDisplayState(confirmedRef.current);
        showToast("Could not update your like right now.", "error");
      }
    } finally {
      inFlightRef.current = false;
      if (mountedRef.current) {
        setIsSyncing(false);
      }
    }
  }

  function handleClick() {
    const nextLiked = !displayState.liked;
    if (nextLiked && !isPostLive) {
      showToast("Upvotes are closed for this post.", "error");
      return;
    }

    const confirmed = confirmedRef.current;
    const delta =
      nextLiked === confirmed.liked ? 0 : nextLiked ? 1 : -1;

    desiredLikedRef.current = nextLiked;
    setDisplayState({
      liked: nextLiked,
      count: Math.max(0, confirmed.count + delta),
    });

    void flushIntent();
  }

  // Ensures double-click/double-tap upvotes without un-upvoting an already upvoted post.
  useImperativeHandle(ref, () => ({
    upvoteOnly() {
      if (!isPostLive) {
        if (!displayState.liked) {
          showToast("Upvotes are closed for this post.", "error");
        }
        return;
      }

      if (desiredLikedRef.current || displayState.liked) {
        return;
      }

      const confirmed = confirmedRef.current;
      const delta = confirmed.liked ? 0 : 1;

      desiredLikedRef.current = true;
      setDisplayState({
        liked: true,
        count: Math.max(0, confirmed.count + delta),
      });

      void flushIntent();
    },
  }));

  const isDisabled = !isPostLive && !displayState.liked;
  const countLabel = displayState.count === 1 ? "upvote" : "upvotes";

  return (
    <m.button
      type="button"
      whileTap={isDisabled ? undefined : MOTION_TAP}
      disabled={isDisabled}
      onClick={handleClick}
      aria-pressed={displayState.liked}
      aria-busy={isSyncing}
      aria-label={`${displayState.liked ? "Remove upvote from" : "Upvote"} post (${displayState.count} ${countLabel})`}
      data-liked={displayState.liked ? "true" : "false"}
      title={isDisabled ? "Upvotes are closed for this post" : undefined}
      className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-55 ${
        displayState.liked
          ? "border-deep-orange/45 bg-peach/70 text-ink hover:bg-peach"
          : "border-transparent bg-transparent text-muted hover:bg-peach/40 hover:text-ink"
      }`}
    >
      <m.span
        aria-hidden="true"
        initial={false}
        animate={
          displayState.liked
            ? { scale: [1, 1.24, 1], y: [0, -3, 0] }
            : { scale: 1, y: 0 }
        }
        transition={{
          duration: MOTION_DURATION.normal,
          ease: MOTION_EASE.standard,
        }}
        className="inline-flex items-center justify-center"
      >
        <ArrowBigUp
          className={`h-[18px] w-[18px] transition-colors duration-150 ${
            displayState.liked ? "text-accent-text" : "text-current"
          }`}
          fill={displayState.liked ? "currentColor" : "none"}
        />
      </m.span>
      <span className="tabular-nums">{displayState.count}</span>
    </m.button>
  );
}
