// Interactive Create Post form with destination, role-gated options, URL preview, and browser image compression.
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Expand, ImagePlus, Trash2, Video } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import {
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_SPRING,
  MOTION_TAP,
} from "@/lib/motion/tokens";
import { SmoothImage } from "@/components/motion/primitives";
import type {
  PostCategory,
  PostClubSummary,
  PostVisibility,
  Role,
} from "@/types/database";
import { createClient } from "@/lib/supabase/client";
import { compressImageInBrowser } from "@/lib/posts/image";
import {
  findBlockedUrlInText,
  isVideoShareLink,
  validateSafeHttpUrl,
} from "@/lib/posts/validation";
import { createPost } from "./actions";
import {
  Badge,
  Button,
  ImagePreviewDialog,
  Select,
  TextField,
  useToast,
} from "@/components/ui";

export interface CreatePostFormProps {
  userId: string;
  userRole: Role;
  clubs: PostClubSummary[];
  administeredClubIds: string[];
  initialVisibility: PostVisibility;
  initialClubId: string;
}

const BASE_CATEGORIES: Array<{ value: PostCategory; label: string }> = [
  { value: "project", label: "Project" },
  { value: "research", label: "Research" },
  { value: "creative", label: "Creative" },
  { value: "campus", label: "Campus" },
];

export function CreatePostForm({
  userId,
  userRole,
  clubs,
  administeredClubIds,
  initialVisibility,
  initialClubId,
}: CreatePostFormProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const canPublishOfficial = userRole === "faculty" || userRole === "admin";
  const categoryOptions = canPublishOfficial
    ? [{ value: "official", label: "Official" }, ...BASE_CATEGORIES]
    : BASE_CATEGORIES;

  const [visibility, setVisibility] = useState<PostVisibility>(initialVisibility);
  const [clubId, setClubId] = useState(initialClubId || clubs[0]?.id || "");
  const [asClub, setAsClub] = useState(false);
  const [category, setCategory] = useState<PostCategory>("project");
  const [isPinned, setIsPinned] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [fullPreviewOpen, setFullPreviewOpen] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const needsClub = visibility === "club" || visibility === "both";
  const canPostAsSelectedClub =
    needsClub && Boolean(clubId) && administeredClubIds.includes(clubId);
  const showVideoBadge = isVideoShareLink(linkUrl);

  async function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setImageError(null);
    if (!file) return;

    setIsProcessingImage(true);
    try {
      const compressed = await compressImageInBrowser(file);
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
      }
      setImageFile(compressed);
      setImagePreviewUrl(URL.createObjectURL(compressed));
    } catch (err) {
      setImageFile(null);
      setImagePreviewUrl(null);
      setImageError(
        err instanceof Error ? err.message : "Could not process this image."
      );
    } finally {
      setIsProcessingImage(false);
      event.target.value = "";
    }
  }

  function handleRemoveImage() {
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }
    setImageFile(null);
    setImagePreviewUrl(null);
    setImageError(null);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const trimmedTitle = title.trim();
    const trimmedBody = body.trim();
    if (trimmedTitle.length < 1 || trimmedTitle.length > 90) {
      setFormError("Title must be between 1 and 90 characters.");
      return;
    }
    if (trimmedBody.length > 700) {
      setFormError("Body must be 700 characters or fewer.");
      return;
    }
    const inlineLinkCheck = findBlockedUrlInText(`${trimmedTitle}\n${trimmedBody}`);
    if (!inlineLinkCheck.ok) {
      setFormError(inlineLinkCheck.error);
      return;
    }
    if (needsClub && !clubId) {
      setFormError("Please select a club for this destination.");
      return;
    }
    if (linkUrl.trim()) {
      const linkCheck = validateSafeHttpUrl(linkUrl);
      if (!linkCheck.ok) {
        setFormError(linkCheck.error);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      let uploadedImageUrl: string | null = null;
      if (imageFile) {
        const supabase = createClient();
        const ext =
          imageFile.type === "image/png"
            ? "png"
            : imageFile.type === "image/webp"
              ? "webp"
              : "jpg";
        const path = `${userId}/${crypto.randomUUID()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("post-images")
          .upload(path, imageFile, {
            contentType: imageFile.type,
            upsert: false,
          });

        if (uploadError) {
          setFormError("Could not upload image. Please try another file.");
          return;
        }

        const { data: publicUrlData } = supabase.storage
          .from("post-images")
          .getPublicUrl(path);
        uploadedImageUrl = publicUrlData.publicUrl;
      }

      const result = await createPost({
        visibility,
        clubId: needsClub ? clubId : null,
        asClub: canPostAsSelectedClub ? asClub : false,
        category,
        isPinned: canPublishOfficial ? isPinned : false,
        title: trimmedTitle,
        body: trimmedBody,
        linkUrl: linkUrl.trim(),
        imageUrl: uploadedImageUrl,
      });

      if (result.error) {
        setFormError(result.error);
        return;
      }

      showToast("Post published!", "success");
      router.push(result.redirectTo ?? "/");
      router.refresh();
    } catch {
      setFormError("Something went wrong while publishing. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="glass-panel rounded-[24px] p-5 sm:p-6">
      <form onSubmit={handleSubmit} className="space-y-5">
        <fieldset className="space-y-2">
          <legend className="text-xs font-bold text-[var(--muted)]">Destination</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {(
              [
                { value: "home", label: "Home feed only" },
                { value: "club", label: "A club only" },
                { value: "both", label: "Home feed and a club" },
              ] as const
            ).map((opt) => {
              const active = visibility === opt.value;
              return (
                <m.button
                  key={opt.value}
                  type="button"
                  whileTap={isSubmitting ? undefined : MOTION_TAP}
                  disabled={isSubmitting}
                  onClick={() => {
                    setVisibility(opt.value);
                    if (opt.value === "home") setAsClub(false);
                  }}
                  aria-pressed={active}
                  className={`relative min-h-[44px] rounded-[13px] border px-3 py-2 text-xs font-bold transition-colors duration-150 ${
                    active
                      ? "border-transparent text-[var(--primary-fg)]"
                      : "border-[var(--line-strong)] bg-[var(--bg-pill)] text-[var(--muted)] hover:border-[var(--line-hover)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
                  }`}
                >
                  {active && (
                    <m.span
                      layoutId="create-destination-pill"
                      transition={MOTION_SPRING.snappy}
                      aria-hidden="true"
                      className="orange-create-btn absolute inset-0 rounded-[13px]"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                </m.button>
              );
            })}
          </div>
        </fieldset>

        <AnimatePresence initial={false}>
          {needsClub && (
            <m.div
              key="club-destination-fields"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{
                duration: MOTION_DURATION.fast,
                ease: MOTION_EASE.standard,
              }}
              className="space-y-3"
            >
              {clubs.length === 0 ? (
                <p className="rounded-[12px] border border-[var(--line)] bg-[var(--panel-soft)] px-3.5 py-2.5 text-sm text-[var(--muted)]">
                  No clubs exist yet. Choose &ldquo;Home feed only&rdquo; or ask an admin to add a club.
                </p>
              ) : (
                <Select
                  label="Club"
                  value={clubId}
                  disabled={isSubmitting}
                  onChange={(e) => {
                    setClubId(e.target.value);
                    if (!administeredClubIds.includes(e.target.value)) {
                      setAsClub(false);
                    }
                  }}
                  options={clubs.map((c) => ({
                    value: c.id,
                    label: `${c.emoji} ${c.name}`,
                  }))}
                />
              )}

              {canPostAsSelectedClub && (
                <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-[12px] border border-[var(--line)] bg-[var(--panel-soft)] px-3.5 py-2">
                  <input
                    type="checkbox"
                    checked={asClub}
                    onChange={(e) => setAsClub(e.target.checked)}
                    disabled={isSubmitting}
                    className="h-5 w-5 accent-[var(--green)]"
                  />
                  <span className="text-sm font-semibold text-[var(--text)]">
                    Post as the club
                  </span>
                </label>
              )}
            </m.div>
          )}
        </AnimatePresence>

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Category"
            value={category}
            disabled={isSubmitting}
            onChange={(e) => setCategory(e.target.value as PostCategory)}
            options={categoryOptions}
          />

          {canPublishOfficial && (
            <div className="flex items-end">
              <label className="flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-[12px] border border-[var(--line)] bg-[var(--panel-soft)] px-3.5 py-2">
                <input
                  type="checkbox"
                  checked={isPinned}
                  onChange={(e) => setIsPinned(e.target.checked)}
                  disabled={isSubmitting}
                  className="h-5 w-5 accent-[var(--orange)]"
                />
                <span className="text-sm font-semibold text-[var(--text)]">
                  Pin this post
                </span>
              </label>
            </div>
          )}
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[var(--muted-2)]">Max 90 characters</span>
            <span className="text-xs text-[var(--muted-2)]">{title.length}/90</span>
          </div>
          <TextField
            label="Title"
            required
            maxLength={90}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={isSubmitting}
            placeholder="Clear, concise headline"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="post-body" className="block text-xs font-bold text-[var(--muted)]">
              Body
            </label>
            <span className="text-xs text-[var(--muted-2)]">{body.length}/700</span>
          </div>
          <textarea
            id="post-body"
            rows={5}
            maxLength={700}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            disabled={isSubmitting}
            placeholder="Share details, context, or what you built..."
            className="w-full rounded-[12px] border border-[var(--line-strong)] bg-[var(--field-bg)] px-3.5 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--muted-2)] focus:border-[var(--orange)] focus:shadow-[0_0_0_3px_var(--focus-ring-soft)] focus:outline-none disabled:opacity-60"
          />
        </div>

        <div className="space-y-2">
          <TextField
            label="Link (optional)"
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            disabled={isSubmitting}
            placeholder="https://..."
            helperText="Accepts full http:// or https:// links (no URL shorteners; YouTube or Drive links show a video preview tag)."
          />
          {showVideoBadge && (
            <div className="flex items-center gap-2">
              <Badge variant="club">
                <Video className="mr-1 h-3 w-3" aria-hidden="true" />
                Video link
              </Badge>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-bold text-[var(--muted)]">
            Image (optional)
          </span>
          <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[12px] border border-[var(--line-strong)] bg-[var(--panel-soft)] px-4 py-2 text-xs font-bold text-[var(--text)] transition-colors duration-150 hover:bg-[var(--panel-strong)]">
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
            <span>{isProcessingImage ? "Compressing..." : "Choose PNG, JPEG, or WebP"}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleImageChange}
              disabled={isSubmitting || isProcessingImage}
              className="sr-only"
            />
          </label>
          <p className="text-xs text-[var(--muted-2)]">
            Automatically compressed in your browser to at most 1 MB and 1600 px.
          </p>

          {imageError && (
            <p className="text-xs font-medium text-[var(--color-danger)]">{imageError}</p>
          )}

          {imagePreviewUrl && (
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setFullPreviewOpen(true)}
                aria-label="Open full image preview"
                className="group relative block aspect-[16/10] w-full max-w-md cursor-zoom-in overflow-hidden rounded-[14px] border border-[var(--line)] bg-[var(--panel-soft)] focus-visible:outline-none"
              >
                <SmoothImage
                  src={imagePreviewUrl}
                  alt="Selected upload preview"
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 100vw, 448px"
                  className="object-cover transition-transform duration-200 group-hover:scale-[1.015]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2.5 bottom-2.5 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-[var(--media-overlay-bg)] text-white opacity-0 backdrop-blur-md transition-opacity duration-150 group-hover:opacity-100"
                >
                  <Expand className="h-3.5 w-3.5" />
                </span>
              </button>
              <Button
                variant="secondary"
                onClick={handleRemoveImage}
                disabled={isSubmitting}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Remove image</span>
              </Button>
            </div>
          )}

          <ImagePreviewDialog
            open={fullPreviewOpen}
            onClose={() => setFullPreviewOpen(false)}
            src={imagePreviewUrl}
            alt="Selected upload preview"
            title={title.trim() || "Upload preview"}
          />
        </div>

        {formError && (
          <p
            role="alert"
            className="rounded-[12px] border border-[var(--pill-orange-border)] bg-[var(--pill-orange-bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
          >
            {formError}
          </p>
        )}

        <Button
          type="submit"
          isLoading={isSubmitting}
          disabled={isProcessingImage || (needsClub && clubs.length === 0)}
          className="w-full"
        >
          {isSubmitting ? "Publishing..." : "Publish post"}
        </Button>
      </form>
    </div>
  );
}
