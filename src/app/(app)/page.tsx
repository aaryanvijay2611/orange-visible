// Client-rendered Home feed matching the emerald-glass welcome, What's New strip, Daily Posts, and Discover grid.
"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowBigUp, BookOpen, Expand, Inbox, Play, Sparkles } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import {
  CATEGORY_LABELS,
  FEED_FILTER_CHIPS,
  formatFullDateTime,
} from "@/lib/posts/format";
import {
  CLIENT_PAGE_SIZE,
  fetchCurrentProfileClient,
  fetchDiscoverHighlightsClient,
  fetchHomeFeedClient,
  fetchOfficialStripClient,
  type DiscoverHighlightItem,
} from "@/lib/posts/client-queries";
import { MOTION_SPRING, MOTION_TAP } from "@/lib/motion/tokens";
import type { PostCategory, PostWithRelations, Role } from "@/types/database";
import {
  MotionFeedItem,
  MotionPage,
  SmoothImage,
} from "@/components/motion/primitives";
import {
  Avatar,
  Badge,
  Button,
  EmptyState,
  ErrorState,
  ImagePreviewDialog,
  Skeleton,
} from "@/components/ui";
import { PostCard } from "@/components/posts/post-card";

const VALID_CATEGORIES = new Set<PostCategory>([
  "official",
  "research",
  "project",
  "creative",
  "campus",
]);

function parseCategory(raw: string | null): PostCategory | undefined {
  if (!raw) return undefined;
  return VALID_CATEGORIES.has(raw as PostCategory)
    ? (raw as PostCategory)
    : undefined;
}

function formatShortUpperDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
  })
    .format(new Date(isoDate))
    .toUpperCase();
}

function HomeFeedInner() {
  const searchParams = useSearchParams();
  const activeCategory = parseCategory(searchParams.get("category"));

  const [userId, setUserId] = useState<string>("");
  const [userRole, setUserRole] = useState<Role>("student");
  const [officialPosts, setOfficialPosts] = useState<PostWithRelations[]>([]);
  const [discoverItems, setDiscoverItems] = useState<DiscoverHighlightItem[]>([]);
  const [posts, setPosts] = useState<PostWithRelations[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [discoverPreview, setDiscoverPreview] = useState<{
    src: string;
    title: string;
  } | null>(null);
  const requestIdRef = useRef(0);

  // Fetch viewer identity, Official strip, and Discover highlights once on mount.
  useEffect(() => {
    let active = true;
    Promise.all([
      fetchCurrentProfileClient(),
      fetchOfficialStripClient(),
      fetchDiscoverHighlightsClient(),
    ]).then(([profile, official, discover]) => {
      if (!active) return;
      setUserId(profile?.id ?? "");
      if (profile) setUserRole(profile.role);
      setOfficialPosts(official);
      setDiscoverItems(discover);
    });

    return () => {
      active = false;
    };
  }, []);

  const loadFeed = useCallback(async () => {
    const reqId = ++requestIdRef.current;
    setIsLoading(true);
    setError(null);
    const feed = await fetchHomeFeedClient({
      category: activeCategory,
      offset: 0,
      limit: CLIENT_PAGE_SIZE,
    });
    if (reqId !== requestIdRef.current) return;

    setPosts(feed.posts);
    setHasMore(feed.hasMore);
    setError(feed.error);
    setIsLoading(false);
  }, [activeCategory]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadFeed();
  }, [loadFeed]);

  const handlePostDeleted = useCallback((deletedId: string) => {
    setPosts((prev) => prev.filter((item) => item.id !== deletedId));
  }, []);

  async function handleLoadMore() {
    if (isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);
    setError(null);
    const result = await fetchHomeFeedClient({
      category: activeCategory,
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

  return (
    <div className="flex flex-1 flex-col space-y-0">
      {/* What's New (Latest Official Strip) */}
      {officialPosts.length > 0 && (
        <MotionPage>
          <section
            aria-labelledby="whatsNewTitle"
            className="glass-panel edge-panel-border-b overflow-hidden"
          >
            <div className="flex items-center justify-between gap-4 px-4 pt-4 pb-3.5 md:px-[21px] md:pt-[20px]">
              <h2
                id="whatsNewTitle"
                className="text-[14px] font-extrabold tracking-[0.65px] text-[var(--text)] uppercase"
              >
                What&apos;s New
              </h2>
              <Link
                href="/notifications"
                className="text-[11px] font-medium text-[var(--muted)] transition-colors hover:text-[var(--orange)]"
              >
                The latest official notices →
              </Link>
            </div>

            <div
              className={`news-flush-grid grid gap-0 overflow-x-auto ${
                officialPosts.length === 1
                  ? "grid-cols-1"
                  : "auto-cols-[84%] grid-flow-col sm:auto-cols-[minmax(215px,1fr)]"
              }`}
            >
              {officialPosts.map((item) => (
                <Link
                  key={item.id}
                  href="/notifications"
                  title={formatFullDateTime(item.created_at)}
                  className="orange-news-card flex min-h-[136px] flex-col p-4 transition-colors duration-150"
                >
                  <div className="mb-3 flex items-center justify-between gap-2.5">
                    <Badge variant="official">Official</Badge>
                    <span className="text-[9.5px] font-bold tracking-wider text-[var(--muted-2)]">
                      {formatShortUpperDate(item.created_at)}
                    </span>
                  </div>
                  <h3 className="mb-1.5 text-[13px] leading-[1.35] font-bold text-[var(--text)]">
                    {item.title}
                  </h3>
                  <p className="line-clamp-2 text-[11px] leading-[1.5] text-[var(--muted)]">
                    {item.body || "Verified announcement from the ORANGE team."}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        </MotionPage>
      )}

      {/* 2-Column Content Grid: Daily Posts + Discover */}
      <div className="grid flex-1 grid-cols-1 items-stretch gap-0 lg:grid-cols-[minmax(0,1.15fr)_minmax(290px,0.85fr)] xl:grid-cols-[minmax(0,1.18fr)_minmax(340px,0.82fr)]">
        {/* Daily Posts Column */}
        <section
          aria-labelledby="dailyPostsTitle"
          className="glass-panel edge-lg-border-r min-w-0 overflow-hidden"
        >
          <div className="px-4 pt-4 pb-3.5 md:px-[21px] md:pt-[20px] md:pb-4">
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
              <h2
                id="dailyPostsTitle"
                className="text-[14px] font-extrabold tracking-[0.65px] text-[var(--text)] uppercase"
              >
                Daily Posts
              </h2>
              <span className="text-[11px] text-[var(--muted)]">
                {activeCategory
                  ? `${CATEGORY_LABELS[activeCategory]} channel`
                  : "Fresh from the community"}
              </span>
            </div>

            <nav
              aria-label="Feed categories"
              className="flex gap-2 overflow-x-auto pb-0.5"
            >
              {FEED_FILTER_CHIPS.map((chip) => {
                const isSelected =
                  chip.key === "all"
                    ? !activeCategory
                    : activeCategory === chip.key;
                const href = chip.key === "all" ? "/" : `/?category=${chip.key}`;

                return (
                  <m.div key={chip.key} whileTap={MOTION_TAP} className="shrink-0">
                    <Link
                      href={href}
                      aria-current={isSelected ? "page" : undefined}
                      className={`relative inline-flex min-h-[38px] items-center rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors duration-150 ${
                        isSelected
                          ? "border-transparent text-[var(--primary-fg)]"
                          : "border-[var(--line)] bg-[var(--bg-pill)] text-[var(--muted)] hover:border-[var(--line-hover)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
                      }`}
                    >
                      {isSelected && (
                        <m.span
                          layoutId="home-category-pill"
                          transition={MOTION_SPRING.snappy}
                          aria-hidden="true"
                          className="orange-create-btn absolute inset-0 rounded-full"
                        />
                      )}
                      <span className="relative z-10">{chip.label}</span>
                    </Link>
                  </m.div>
                );
              })}
            </nav>
          </div>

          {isLoading ? (
            <div className="divide-y divide-[var(--line)] border-t border-[var(--line)]">
              <Skeleton className="h-44 w-full rounded-none" />
              <Skeleton className="h-44 w-full rounded-none" />
            </div>
          ) : error && posts.length === 0 ? (
            <div className="flush-stack">
              <ErrorState
                flush
                title="Could not load feed"
                message={error}
                onRetry={loadFeed}
              />
            </div>
          ) : posts.length === 0 ? (
            <MotionPage className="flush-stack">
              <EmptyState
                flush
                title="No posts here yet"
                description="Be the first to share an update, project, or campus moment."
                actionLabel="Create a post"
                actionHref="/create"
                icon={<Inbox className="h-5 w-5" aria-hidden="true" />}
              />
            </MotionPage>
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

              {hasMore ? (
                <div className="flex justify-center border-t border-[var(--line)] px-4 py-3.5 md:px-[21px]">
                  <Button
                    variant="secondary"
                    isLoading={isLoadingMore}
                    onClick={handleLoadMore}
                  >
                    Load more
                  </Button>
                </div>
              ) : (
                <p className="border-t border-[var(--line)] px-4 py-3 text-center text-[11px] text-[var(--muted-2)] md:px-[21px]">
                  You&apos;re all caught up for now.
                </p>
              )}
            </div>
          )}
        </section>

        {/* Discover Column (Classic rounded panel & cards on desktop side, flush on mobile) */}
        <div className="min-w-0 lg:p-4 xl:p-5">
          <aside
            aria-labelledby="discoverTitle"
            className="glass-panel discover-classic-panel edge-panel-border-t min-w-0 overflow-hidden lg:sticky lg:top-4 lg:p-[20px_21px_21px]"
          >
            <div className="flex items-center justify-between gap-4 px-4 pt-4 pb-3.5 md:px-[21px] md:pt-[20px] md:pb-4 lg:px-0 lg:pt-0 lg:pb-3.5">
              <h2
                id="discoverTitle"
                className="text-[14px] font-extrabold tracking-[0.65px] text-[var(--text)] uppercase"
              >
                Discover
              </h2>
              <span className="text-[11px] text-[var(--muted)]">
                A little inspiration
              </span>
            </div>

            {discoverItems.length === 0 ? (
              <div className="orange-card orange-card-flush discover-classic-card p-5 text-center">
                <p className="text-xs font-semibold text-[var(--text)]">
                  Campus highlights appear here
                </p>
                <p className="mt-1 text-[11px] text-[var(--muted)]">
                  Share a post with an image or video link, or browse Clubs and Research.
                </p>
                <div className="mt-3 flex justify-center gap-2">
                  <Link
                    href="/clubs"
                    className="inline-flex min-h-[38px] items-center rounded-[12px] border border-[var(--line-strong)] bg-[var(--panel-soft)] px-3 text-xs font-semibold text-[var(--text)] hover:bg-[var(--panel-strong)]"
                  >
                    Clubs
                  </Link>
                  <Link
                    href="/research"
                    className="inline-flex min-h-[38px] items-center rounded-[12px] border border-[var(--line-strong)] bg-[var(--panel-soft)] px-3 text-xs font-semibold text-[var(--text)] hover:bg-[var(--panel-strong)]"
                  >
                    Research
                  </Link>
                </div>
              </div>
            ) : (
              <div className="discover-flush-grid grid grid-cols-1 gap-0 sm:grid-cols-2 lg:grid-cols-1 lg:gap-3">
                {discoverItems.map((item) => {
                  const cardInner = (
                    <article className="orange-card orange-card-flush discover-classic-card group h-full overflow-hidden transition-all duration-150 hover:border-[var(--line-hover)] hover:bg-[var(--surface-hover)] lg:hover:-translate-y-0.5">
                      <div
                        style={{ background: "var(--discover-fallback-bg)" }}
                        className="relative min-h-[156px] overflow-hidden"
                      >
                        {item.imageUrl ? (
                          <SmoothImage
                            src={item.imageUrl}
                            alt={item.title}
                            fill
                            sizes="(max-width: 1024px) 100vw, 420px"
                            className="object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div
                            aria-hidden="true"
                            className="flex h-[156px] items-center justify-center text-4xl opacity-85"
                          >
                            {item.emoji ? (
                              <span>{item.emoji}</span>
                            ) : item.kind === "research" ? (
                              <BookOpen className="h-9 w-9 text-[var(--orange)]" />
                            ) : (
                              <Sparkles className="h-9 w-9 text-[var(--green)]" />
                            )}
                          </div>
                        )}
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
                        />
                        <span className="absolute top-3 left-3 z-10 rounded-full border border-white/25 bg-[var(--media-overlay-bg)] px-2.5 py-1 text-[9px] font-extrabold tracking-[0.6px] text-white uppercase backdrop-blur-md">
                          {item.label}
                        </span>
                        {item.isVideo && (
                          <div className="absolute inset-0 z-10 grid place-items-center">
                            <span className="grid h-11 w-11 place-items-center rounded-full border border-white/60 bg-[var(--media-overlay-bg)] text-white backdrop-blur-sm">
                              <Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true" />
                            </span>
                          </div>
                        )}
                        {item.imageUrl && !item.href && (
                          <span
                            aria-hidden="true"
                            className="absolute right-2.5 bottom-2.5 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-[var(--media-overlay-bg)] text-white opacity-0 backdrop-blur-md transition-opacity duration-150 group-hover:opacity-100"
                          >
                            <Expand className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </div>

                      <div className="p-4 lg:p-3.5">
                        <h3 className="line-clamp-2 text-[12.5px] leading-[1.4] font-bold text-[var(--text)]">
                          {item.title}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-[11px] leading-[1.5] text-[var(--muted)]">
                          {item.description}
                        </p>
                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-1.5">
                            {item.kind === "post" && item.authorName && (
                              <Avatar
                                name={item.authorName}
                                src={item.authorAvatarUrl}
                                size="xs"
                                className="h-5 w-5 text-[9px]"
                              />
                            )}
                            <span className="truncate text-[10px] text-[var(--muted-2)]">
                              {item.meta}
                            </span>
                          </div>
                          {typeof item.likeCount === "number" && (
                            <span
                              aria-label={`${item.likeCount} ${item.likeCount === 1 ? "upvote" : "upvotes"}`}
                              className="inline-flex shrink-0 items-center gap-1 text-[10.5px] font-semibold text-[var(--muted)]"
                            >
                              <ArrowBigUp className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{item.likeCount}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  );

                  if (!item.href && item.imageUrl) {
                    const previewUrl = item.imageUrl;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          setDiscoverPreview({ src: previewUrl, title: item.title })
                        }
                        aria-label={`Preview image for ${item.title}`}
                        className="block h-full w-full cursor-zoom-in text-left focus-visible:outline-none lg:rounded-[19px]"
                      >
                        {cardInner}
                      </button>
                    );
                  }

                  if (!item.href) return <div key={item.id}>{cardInner}</div>;

                  return item.external ? (
                    <a
                      key={item.id}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block h-full lg:rounded-[19px]"
                    >
                      {cardInner}
                    </a>
                  ) : (
                    <Link
                      key={item.id}
                      href={item.href}
                      className="block h-full lg:rounded-[19px]"
                    >
                      {cardInner}
                    </Link>
                  );
                })}
              </div>
            )}
          </aside>
        </div>
      </div>

      <ImagePreviewDialog
        open={Boolean(discoverPreview)}
        onClose={() => setDiscoverPreview(null)}
        src={discoverPreview?.src ?? null}
        alt={discoverPreview ? `Image for ${discoverPreview.title}` : "Image preview"}
        title={discoverPreview?.title}
      />
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="divide-y divide-[var(--line)]">
          <Skeleton className="h-36 w-full rounded-none" />
          <Skeleton className="h-72 w-full rounded-none" />
        </div>
      }
    >
      <HomeFeedInner />
    </Suspense>
  );
}
