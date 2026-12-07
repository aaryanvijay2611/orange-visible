// Accessible modal for uploading, previewing, replacing, and removing a user's profile picture.
"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ImagePlus, RotateCcw, Trash2, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { emitProfileAvatarUpdated } from "@/lib/auth/profile-events";
import {
  AVATAR_IMAGE_OPTIONS,
  compressImageInBrowser,
} from "@/lib/posts/image";
import {
  removeProfileAvatar,
  updateProfileAvatar,
} from "@/app/(app)/profile/actions";
import { Avatar, Button, Dialog, useToast } from "@/components/ui";

export interface AvatarEditorDialogProps {
  open: boolean;
  onClose: () => void;
  userId: string;
  userName: string;
  currentAvatarUrl: string | null;
  onAvatarChange: (nextAvatarUrl: string | null) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function mapUploadError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("bucket") && lower.includes("not found")) {
    return "Profile picture storage is not configured yet. Please run migration 0009_avatars.sql in Supabase.";
  }
  if (
    lower.includes("row-level security") ||
    lower.includes("policy") ||
    lower.includes("unauthorized")
  ) {
    return "You do not have permission to update this profile picture.";
  }
  if (lower.includes("size") || lower.includes("payload") || lower.includes("413")) {
    return "Image exceeds the 2 MB upload limit. Please try a smaller photo.";
  }
  if (lower.includes("mime") || lower.includes("type")) {
    return "Only PNG, JPEG, or WebP images are allowed.";
  }
  return "Could not upload your profile picture. Please try again.";
}

export function AvatarEditorDialog({
  open,
  onClose,
  userId,
  userName,
  currentAvatarUrl,
  onAvatarChange,
}: AvatarEditorDialogProps) {
  const inputId = useId();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [stagedFile, setStagedFile] = useState<File | null>(null);
  const [stagedPreviewUrl, setStagedPreviewUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [isDragActive, setIsDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isBusy = isProcessing || isSaving || isRemoving;

  const clearStaged = useCallback(() => {
    setStagedPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setStagedFile(null);
  }, []);

  useEffect(() => {
    return () => {
      if (stagedPreviewUrl) {
        URL.revokeObjectURL(stagedPreviewUrl);
      }
    };
  }, [stagedPreviewUrl]);

  function handleDialogClose() {
    if (isBusy) return;
    clearStaged();
    setConfirmRemove(false);
    setError(null);
    setIsDragActive(false);
    onClose();
  }

  async function processSelectedFile(file: File | undefined | null) {
    if (!file || isBusy) return;
    setError(null);
    setConfirmRemove(false);
    setIsProcessing(true);
    try {
      const compressed = await compressImageInBrowser(
        file,
        AVATAR_IMAGE_OPTIONS
      );
      const nextPreviewUrl = URL.createObjectURL(compressed);
      setStagedPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return nextPreviewUrl;
      });
      setStagedFile(compressed);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not process this image."
      );
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  function handleFileInputChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    void processSelectedFile(file);
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragActive(false);
    if (isBusy) return;
    const file = event.dataTransfer.files?.[0];
    void processSelectedFile(file);
  }

  async function handleSave() {
    if (!stagedFile || isBusy) return;
    setError(null);
    setIsSaving(true);

    const supabase = createClient();
    const ext =
      stagedFile.type === "image/png"
        ? "png"
        : stagedFile.type === "image/webp"
          ? "webp"
          : "jpg";
    const storagePath = `${userId}/${crypto.randomUUID()}.${ext}`;
    let uploaded = false;

    try {
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(storagePath, stagedFile, {
          contentType: stagedFile.type,
          cacheControl: "31536000",
          upsert: false,
        });

      if (uploadError) {
        setError(mapUploadError(uploadError.message));
        return;
      }
      uploaded = true;

      const { data: publicUrlData } = supabase.storage
        .from("avatars")
        .getPublicUrl(storagePath);

      const result = await updateProfileAvatar(publicUrlData.publicUrl);
      if (result.error) {
        await supabase.storage.from("avatars").remove([storagePath]);
        setError(result.error);
        return;
      }

      const nextUrl = result.avatarUrl ?? publicUrlData.publicUrl;
      clearStaged();
      setConfirmRemove(false);
      onAvatarChange(nextUrl);
      emitProfileAvatarUpdated(nextUrl);
      showToast("Profile picture saved.", "success");
      onClose();
    } catch {
      if (uploaded) {
        await supabase.storage.from("avatars").remove([storagePath]);
      }
      setError("Could not save your profile picture right now. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleConfirmRemove() {
    if (!currentAvatarUrl || isBusy) return;
    setError(null);
    setIsRemoving(true);
    try {
      const result = await removeProfileAvatar();
      if (result.error) {
        setError(result.error);
        return;
      }
      clearStaged();
      setConfirmRemove(false);
      onAvatarChange(null);
      emitProfileAvatarUpdated(null);
      showToast("Profile picture removed.", "success");
      onClose();
    } catch {
      setError("Could not remove your profile picture right now. Please try again.");
    } finally {
      setIsRemoving(false);
    }
  }

  const activePreviewUrl = stagedPreviewUrl ?? currentAvatarUrl;
  const statusLabel = stagedPreviewUrl
    ? "Preview — not saved yet"
    : currentAvatarUrl
      ? "Current profile picture"
      : "Default initials avatar";

  return (
    <Dialog
      open={open}
      onClose={handleDialogClose}
      title="Profile picture"
      description="Upload a PNG, JPEG, or WebP photo. Preview how it looks before saving."
    >
      <div className="space-y-4">
        {/* Live Preview Stage */}
        <div className="rounded-[18px] border border-[var(--line)] bg-[var(--panel-soft)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                stagedPreviewUrl
                  ? "border-[var(--pill-orange-border)] bg-[var(--pill-orange-bg)] text-[var(--pill-orange-text)]"
                  : "border-[var(--line)] bg-[var(--panel)] text-[var(--muted)]"
              }`}
            >
              {statusLabel}
            </span>
            {stagedFile && (
              <span className="text-[11px] font-medium text-[var(--muted-2)]">
                Optimized: {formatBytes(stagedFile.size)}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 py-2">
            <div className="flex flex-col items-center gap-1.5">
              <Avatar
                name={userName}
                src={activePreviewUrl}
                size="xl"
                shape="circle"
                className="ring-2 ring-[var(--line-strong)]"
              />
              <span className="text-[11px] font-medium text-[var(--muted-2)]">
                Profile &amp; Header
              </span>
            </div>

            <div className="flex flex-col items-center gap-1.5">
              <Avatar
                name={userName}
                src={activePreviewUrl}
                size="md"
                shape="rounded"
                className="ring-1 ring-[var(--line-strong)]"
              />
              <span className="text-[11px] font-medium text-[var(--muted-2)]">
                Feed Posts
              </span>
            </div>
          </div>
        </div>

        {/* Upload / Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!isBusy) setIsDragActive(true);
          }}
          onDragLeave={() => setIsDragActive(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center gap-2 rounded-[16px] border border-dashed px-4 py-4 text-center transition-colors duration-150 ${
            isDragActive
              ? "border-[var(--orange)] bg-[var(--pill-orange-bg)]"
              : "border-[var(--line-strong)] bg-[var(--field-bg)]"
          }`}
        >
          <label
            htmlFor={inputId}
            className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[12px] border border-[var(--line-strong)] bg-[var(--panel-strong)] px-4 py-2 text-xs font-bold text-[var(--text)] transition-colors duration-150 hover:border-[var(--orange)] ${
              isBusy ? "pointer-events-none opacity-60" : ""
            }`}
          >
            {stagedFile || currentAvatarUrl ? (
              <ImagePlus className="h-4 w-4 text-[var(--orange)]" aria-hidden="true" />
            ) : (
              <Upload className="h-4 w-4 text-[var(--orange)]" aria-hidden="true" />
            )}
            <span>
              {isProcessing
                ? "Preparing preview..."
                : stagedFile
                  ? "Choose another photo"
                  : currentAvatarUrl
                    ? "Choose replacement photo"
                    : "Choose photo from device"}
            </span>
          </label>
          <input
            ref={fileInputRef}
            id={inputId}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileInputChange}
            disabled={isBusy}
            className="sr-only"
          />
          <p className="text-xs text-[var(--muted-2)]">
            Drag and drop here, or browse. PNG, JPEG, or WebP (cropped 1:1 &amp; compressed to &le; 512 KB).
          </p>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-[12px] border border-[var(--pill-orange-border)] bg-[var(--pill-orange-bg)] px-3.5 py-2.5 text-sm font-medium text-[var(--text)]"
          >
            {error}
          </p>
        )}

        {/* Remove Confirmation Strip */}
        {confirmRemove && currentAvatarUrl && !stagedFile && (
          <div className="space-y-3 rounded-[14px] border border-[var(--line-strong)] bg-[var(--panel-soft)] p-3.5">
            <p className="text-xs leading-relaxed text-[var(--text)]">
              Remove your current profile picture? Your initials avatar will appear everywhere instead.
            </p>
            <div className="flex flex-wrap justify-end gap-2">
              <Button
                variant="secondary"
                disabled={isRemoving}
                onClick={() => setConfirmRemove(false)}
              >
                Keep photo
              </Button>
              <Button
                variant="danger"
                isLoading={isRemoving}
                onClick={handleConfirmRemove}
              >
                Confirm remove
              </Button>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-3">
          <div>
            {currentAvatarUrl && !stagedFile && !confirmRemove && (
              <Button
                variant="danger"
                disabled={isBusy}
                onClick={() => {
                  setError(null);
                  setConfirmRemove(true);
                }}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Remove photo</span>
              </Button>
            )}
            {stagedFile && (
              <Button
                variant="secondary"
                disabled={isBusy}
                onClick={() => {
                  clearStaged();
                  setError(null);
                }}
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Discard preview</span>
              </Button>
            )}
          </div>

          <div className="ml-auto flex flex-wrap gap-2">
            <Button
              variant="secondary"
              disabled={isBusy}
              onClick={handleDialogClose}
            >
              {stagedFile ? "Cancel" : "Done"}
            </Button>
            {stagedFile && (
              <Button
                variant="primary"
                isLoading={isSaving}
                disabled={isProcessing}
                onClick={handleSave}
              >
                Save photo
              </Button>
            )}
          </div>
        </div>
      </div>
    </Dialog>
  );
}
