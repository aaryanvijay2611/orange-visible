// Client-rendered Official notifications page styled in frosted glass panels.
"use client";

import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  fetchCurrentProfileClient,
  fetchOfficialNotificationsClient,
} from "@/lib/posts/client-queries";
import type { PostWithRelations, Role } from "@/types/database";
import { MotionFeedItem, MotionPage } from "@/components/motion/primitives";
import { Badge, EmptyState, ErrorState, Skeleton } from "@/components/ui";
import { PostCard } from "@/components/posts/post-card";

export default function NotificationsPage() {
  const [userId, setUserId] = useState("");
  const [userRole, setUserRole] = useState<Role>("student");
  const [newPosts, setNewPosts] = useState<PostWithRelations[]>([]);
  const [previousPosts, setPreviousPosts] = useState<PostWithRelations[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      const profile = await fetchCurrentProfileClient();
      if (!active || !profile) {
        setLoading(false);
        return;
      }

      const res = await fetchOfficialNotificationsClient(
        profile.last_seen_official_at
      );
      if (!active) return;

      setUserId(profile.id);
      setUserRole(profile.role);
      setNewPosts(res.newPosts);
      setPreviousPosts(res.previousPosts);
      setError(res.error);
      setLoading(false);

      if (!res.error) {
        const supabase = createClient();
        await supabase
          .from("profiles")
          .update({ last_seen_official_at: new Date().toISOString() })
          .eq("id", profile.id);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="glass-panel flex-1 space-y-4 p-5 md:p-6">
        <Skeleton className="h-8 w-52" />
        <Skeleton className="h-36 w-full rounded-none" />
        <Skeleton className="h-36 w-full rounded-none" />
      </div>
    );
  }

  const totalCount = newPosts.length + previousPosts.length;

  return (
    <MotionPage className="glass-panel flex-1 overflow-hidden">
      <header className="space-y-1 px-4 pt-4 pb-4 md:px-6 md:pt-6 md:pb-5">
        <p className="text-[10px] font-extrabold tracking-[1.7px] text-[var(--orange)] uppercase">
          Verified notices
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">
          Official Notifications
        </h1>
        <p className="text-sm text-[var(--muted)]">
          Verified college announcements from faculty and administrators.
        </p>
      </header>

      {error ? (
        <div className="flush-stack">
          <ErrorState
            flush
            title="Could not load notifications"
            message={error}
          />
        </div>
      ) : totalCount === 0 ? (
        <div className="flush-stack">
          <EmptyState
            flush
            title="No official notices yet"
            description="Verified college announcements will appear here as soon as they are published."
            actionLabel="Back to Home"
            actionHref="/"
            icon={<Bell className="h-5 w-5" aria-hidden="true" />}
          />
        </div>
      ) : (
        <div className="space-y-0">
          {newPosts.length > 0 && (
            <section aria-label="New official notices">
              <div className="flex items-center gap-2 px-4 pb-3 md:px-6">
                <h2 className="text-xs font-extrabold tracking-[0.8px] text-[var(--text)] uppercase">
                  New
                </h2>
                <Badge variant="official">{newPosts.length} new</Badge>
              </div>
              <div className="flush-stack">
                {newPosts.map((post, idx) => (
                  <MotionFeedItem key={post.id} index={idx}>
                    <PostCard
                      flush
                      post={post}
                      currentUserId={userId}
                      currentUserRole={userRole}
                    />
                  </MotionFeedItem>
                ))}
              </div>
            </section>
          )}

          {previousPosts.length > 0 && (
            <section aria-label="Previous official notices">
              <h2
                className={`px-4 pb-3 text-xs font-extrabold tracking-[0.8px] text-[var(--muted)] uppercase md:px-6 ${
                  newPosts.length > 0 ? "border-t border-[var(--line)] pt-4" : ""
                }`}
              >
                Earlier official notices
              </h2>
              <div className="flush-stack">
                {previousPosts.map((post, idx) => (
                  <MotionFeedItem key={post.id} index={idx}>
                    <PostCard
                      flush
                      post={post}
                      currentUserId={userId}
                      currentUserRole={userRole}
                    />
                  </MotionFeedItem>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </MotionPage>
  );
}
