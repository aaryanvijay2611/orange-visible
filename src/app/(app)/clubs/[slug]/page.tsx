// Client-rendered Club detail page styled in frosted glass panels with 'Run by' admins and club feed.
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Inbox, Plus, Users } from "lucide-react";
import { AnimatePresence } from "motion/react";
import {
  CLIENT_PAGE_SIZE,
  fetchClubBySlugClient,
  fetchClubFeedClient,
  fetchCurrentProfileClient,
} from "@/lib/posts/client-queries";
import type { ClubWithAdmins, PostWithRelations, Role } from "@/types/database";
import { MotionFeedItem, MotionPage } from "@/components/motion/primitives";
import {
  Avatar,
  Badge,
  Button,
  EmptyState,
  ErrorState,
  Skeleton,
} from "@/components/ui";
import { PostCard } from "@/components/posts/post-card";

export default function ClubDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ?? "";

  const [userId, setUserId] = useState("");
  const [userRole, setUserRole] = useState<Role>("student");
  const [club, setClub] = useState<ClubWithAdmins | null>(null);
  const [posts, setPosts] = useState<PostWithRelations[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFoundClub, setNotFoundClub] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const loadClub = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    setNotFoundClub(false);

    const [profile, clubData] = await Promise.all([
      fetchCurrentProfileClient(),
      fetchClubBySlugClient(slug),
    ]);

    if (!clubData) {
      setNotFoundClub(true);
      setLoading(false);
      return;
    }

    const feed = await fetchClubFeedClient({
      clubId: clubData.id,
      offset: 0,
      limit: CLIENT_PAGE_SIZE,
    });

    setUserId(profile?.id ?? "");
    if (profile) setUserRole(profile.role);
    setClub(clubData);
    setPosts(feed.posts);
    setHasMore(feed.hasMore);
    setError(feed.error);
    setLoading(false);
  }, [slug]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadClub();
  }, [loadClub]);

  const handlePostDeleted = useCallback((deletedId: string) => {
    setPosts((prev) => prev.filter((item) => item.id !== deletedId));
  }, []);

  async function handleLoadMore() {
    if (!club || isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);
    setError(null);
    const result = await fetchClubFeedClient({
      clubId: club.id,
      offset: posts.length,
      limit: CLIENT_PAGE_SIZE,
    });
    if (result.error) {
      setError(result.error);
    } else {
      setPosts((prev) => [...prev, ...result.posts]);
      setHasMore(result.hasMore);
    }
    setIsLoadingMore(false);
  }

  if (loading) {
    return (
      <div className="divide-y divide-[var(--line)]">
        <Skeleton className="h-36 w-full rounded-none" />
        <Skeleton className="h-44 w-full rounded-none" />
      </div>
    );
  }

  if (notFoundClub || !club) {
    return (
      <MotionPage className="mx-auto max-w-md py-12">
        <EmptyState
          title="Club not found"
          description="This club does not exist or may have been removed."
          actionLabel="Browse all clubs"
          actionHref="/clubs"
          icon={<Users className="h-5 w-5" aria-hidden="true" />}
        />
      </MotionPage>
    );
  }

  return (
    <MotionPage className="flex flex-1 flex-col space-y-0">
      <div className="glass-panel edge-panel-border-b space-y-4 p-4 md:p-6">
        <Link
          href="/clubs"
          className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-bold text-[var(--muted)] transition-colors hover:text-[var(--text)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>All clubs</span>
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span
              aria-hidden="true"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] border border-[var(--line-strong)] bg-[var(--panel-soft)] text-3xl"
            >
              {club.emoji}
            </span>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">
                  {club.name}
                </h1>
                <Badge variant="club">Club</Badge>
              </div>
              {club.description && (
                <p className="text-sm text-[var(--muted)]">{club.description}</p>
              )}
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--muted)]">
                <span className="font-bold text-[var(--text)]">Run by:</span>
                {club.admins.length > 0 ? (
                  club.admins.map((admin) => (
                    <span
                      key={admin.id}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--panel-soft)] py-0.5 pr-2.5 pl-1 text-xs font-medium text-[var(--text)]"
                    >
                      <Avatar
                        name={admin.full_name}
                        src={admin.avatar_url}
                        size="xs"
                        className="h-5 w-5 text-[9px]"
                      />
                      <span>{admin.full_name}</span>
                    </span>
                  ))
                ) : (
                  <span>No admins assigned yet</span>
                )}
              </div>
            </div>
          </div>

          <Link
            href={`/create?visibility=club&club=${club.slug}`}
            className="orange-create-btn inline-flex min-h-[44px] items-center gap-1.5 rounded-[14px] px-4 py-2 text-sm font-extrabold transition-all duration-150 hover:brightness-105"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Post in this club</span>
          </Link>
        </div>
      </div>

      <section className="glass-panel flex-1 overflow-hidden">
        <div className="flex items-center justify-between gap-2 px-4 pt-4 pb-3.5 md:px-6 md:pt-6 md:pb-4">
          <h2 className="text-[14px] font-extrabold tracking-[0.65px] text-[var(--text)] uppercase">
            Club Feed
          </h2>
          <span className="text-[11px] text-[var(--muted)]">
            Updates from {club.name}
          </span>
        </div>

        {error && posts.length === 0 ? (
          <div className="flush-stack">
            <ErrorState
              flush
              title="Could not load club posts"
              message={error}
              onRetry={loadClub}
            />
          </div>
        ) : posts.length === 0 ? (
          <div className="flush-stack">
            <EmptyState
              flush
              title="No posts in this club yet"
              description="Start a conversation or share an update with this club."
              actionLabel="Post in this club"
              actionHref={`/create?visibility=club&club=${club.slug}`}
              icon={<Inbox className="h-5 w-5" aria-hidden="true" />}
            />
          </div>
        ) : (
          <div>
            <div className="flush-stack">
              <AnimatePresence initial={false}>
                {posts.map((post, idx) => (
                  <MotionFeedItem key={post.id} index={idx}>
                    <PostCard
                      flush
                      post={post}
                      currentUserId={userId}
                      currentUserRole={userRole}
                      onDeleted={handlePostDeleted}
                    />
                  </MotionFeedItem>
                ))}
              </AnimatePresence>
            </div>

            {error && (
              <ErrorState
                flush
                title="Could not load more posts"
                message={error}
                onRetry={handleLoadMore}
              />
            )}

            {hasMore && (
              <div className="flex justify-center border-t border-[var(--line)] px-4 py-3.5 md:px-6">
                <Button
                  variant="secondary"
                  isLoading={isLoadingMore}
                  onClick={handleLoadMore}
                >
                  Load more
                </Button>
              </div>
            )}
          </div>
        )}
      </section>
    </MotionPage>
  );
}
