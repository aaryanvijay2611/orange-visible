// Client-rendered user profile page styled in frosted glass panels with profile picture controls and own posts feed.
"use client";

import { useCallback, useEffect, useState } from "react";
import { Camera, Expand, Inbox } from "lucide-react";
import { AnimatePresence } from "motion/react";
import {
  fetchCurrentProfileClient,
  fetchUserPostsClient,
} from "@/lib/posts/client-queries";
import type { PostWithRelations, Profile } from "@/types/database";
import { MotionFeedItem, MotionPage } from "@/components/motion/primitives";
import {
  Avatar,
  Badge,
  Button,
  EmptyState,
  ErrorState,
  ImagePreviewDialog,
  Skeleton,
} from "@/components/ui";
import { AvatarEditorDialog } from "@/components/profile/avatar-editor-dialog";
import { ThemePreferencesPanel } from "@/components/profile/theme-preferences-panel";
import { PostCard } from "@/components/posts/post-card";

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [posts, setPosts] = useState<PostWithRelations[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [avatarEditorOpen, setAvatarEditorOpen] = useState(false);
  const [avatarPreviewOpen, setAvatarPreviewOpen] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      const current = await fetchCurrentProfileClient();
      if (!active) return;
      if (!current) {
        setLoading(false);
        return;
      }
      const res = await fetchUserPostsClient(current.id);
      if (!active) return;
      setProfile(current);
      setPosts(res.posts);
      setError(res.error);
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const handlePostDeleted = useCallback((deletedId: string) => {
    setPosts((prev) => prev.filter((item) => item.id !== deletedId));
  }, []);

  const handleAvatarChange = useCallback((nextAvatarUrl: string | null) => {
    setProfile((prev) => (prev ? { ...prev, avatar_url: nextAvatarUrl } : prev));
    setPosts((prev) =>
      prev.map((post) =>
        post.author
          ? { ...post, author: { ...post.author, avatar_url: nextAvatarUrl } }
          : post
      )
    );
  }, []);

  if (loading) {
    return (
      <div className="divide-y divide-[var(--line)]">
        <Skeleton className="h-36 w-full rounded-none" />
        <Skeleton className="h-44 w-full rounded-none" />
      </div>
    );
  }

  if (!profile) {
    return (
      <ErrorState
        flush
        message="Could not load your profile right now."
        onRetry={() => window.location.reload()}
      />
    );
  }

  const displayName = profile.full_name || profile.email;

  return (
    <MotionPage className="flex flex-1 flex-col space-y-0">
      <div className="glass-panel edge-panel-border-b space-y-4 p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <button
              type="button"
              onClick={() =>
                profile.avatar_url
                  ? setAvatarPreviewOpen(true)
                  : setAvatarEditorOpen(true)
              }
              aria-label={
                profile.avatar_url
                  ? "View profile picture full size"
                  : "Upload a profile picture"
              }
              className="group relative shrink-0 rounded-full focus-visible:outline-none"
            >
              <Avatar
                name={displayName}
                src={profile.avatar_url}
                size="xl"
                className="ring-2 ring-[var(--line-strong)] transition-transform duration-150 group-hover:scale-[1.02]"
              />
              <span
                aria-hidden="true"
                className={`absolute right-0 bottom-0 inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-[var(--bg-2)] shadow-xs transition-opacity duration-150 ${
                  profile.avatar_url
                    ? "bg-[var(--media-overlay-bg)] text-white opacity-0 group-hover:opacity-100"
                    : "bg-[var(--orange)] text-[var(--primary-fg)]"
                }`}
              >
                {profile.avatar_url ? (
                  <Expand className="h-3.5 w-3.5" />
                ) : (
                  <Camera className="h-3.5 w-3.5" />
                )}
              </span>
            </button>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-xl font-bold tracking-tight text-[var(--text)]">
                  {profile.full_name}
                </h1>
                <Badge
                  variant={
                    profile.role === "admin"
                      ? "admin"
                      : profile.role === "faculty"
                        ? "faculty"
                        : "club"
                  }
                >
                  {profile.role.replace("_", " ")}
                </Badge>
              </div>
              <p className="mt-0.5 truncate text-xs text-[var(--muted-2)]">
                {profile.email}
              </p>
            </div>
          </div>

          <Button
            variant="secondary"
            onClick={() => setAvatarEditorOpen(true)}
            className="shrink-0"
          >
            <Camera className="h-4 w-4" aria-hidden="true" />
            <span>{profile.avatar_url ? "Change photo" : "Upload photo"}</span>
          </Button>
        </div>

        {profile.bio && (
          <p className="text-sm leading-relaxed text-[var(--muted)]">{profile.bio}</p>
        )}

        {profile.interests.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {profile.interests.map((tag) => (
              <Badge key={tag} variant="neutral">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </div>

      <ThemePreferencesPanel />

      <section
        aria-label="Your posts"
        className="glass-panel flex-1 overflow-hidden"
      >
        <div className="flex items-center justify-between px-4 pt-4 pb-3.5 md:px-6 md:pt-6 md:pb-4">
          <h2 className="text-[14px] font-extrabold tracking-[0.65px] text-[var(--text)] uppercase">
            Your posts
          </h2>
          <span className="text-[11px] text-[var(--muted)]">
            {posts.length} {posts.length === 1 ? "post" : "posts"}
          </span>
        </div>

        {error ? (
          <div className="flush-stack">
            <ErrorState flush title="Could not load your posts" message={error} />
          </div>
        ) : posts.length === 0 ? (
          <div className="flush-stack">
            <EmptyState
              flush
              title="You have not posted yet"
              description="Share a project, creative work, or campus update with ORANGE."
              actionLabel="Create a post"
              actionHref="/create"
              icon={<Inbox className="h-5 w-5" aria-hidden="true" />}
            />
          </div>
        ) : (
          <div className="flush-stack">
            <AnimatePresence initial={false}>
              {posts.map((post, idx) => (
                <MotionFeedItem key={post.id} index={idx}>
                  <PostCard
                    flush
                    post={post}
                    currentUserId={profile.id}
                    currentUserRole={profile.role}
                    onDeleted={handlePostDeleted}
                  />
                </MotionFeedItem>
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>

      <AvatarEditorDialog
        open={avatarEditorOpen}
        onClose={() => setAvatarEditorOpen(false)}
        userId={profile.id}
        userName={displayName}
        currentAvatarUrl={profile.avatar_url}
        onAvatarChange={handleAvatarChange}
      />

      <ImagePreviewDialog
        open={avatarPreviewOpen}
        onClose={() => setAvatarPreviewOpen(false)}
        src={profile.avatar_url}
        alt={`${displayName}'s profile picture`}
        title={displayName}
      />
    </MotionPage>
  );
}
