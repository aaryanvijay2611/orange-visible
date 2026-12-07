// Client UI for /admin/clubs: create/edit clubs and assign/remove club admins.
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Edit2, Plus, UserPlus, Users, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  CLUB_IMAGE_MAX_BYTES,
  DEFAULT_CLUB_TEXT_COLOR,
} from "@/lib/clubs/constants";
import { compressImageInBrowser } from "@/lib/posts/image";
import type { Role } from "@/types/database";
import {
  addClubAdmin,
  createClub,
  removeClubAdmin,
  updateClub,
} from "@/app/(app)/admin/actions";
import { ClubAppearanceFields } from "@/components/clubs/club-appearance-fields";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Dialog,
  EmptyState,
  TextField,
  useToast,
} from "@/components/ui";

export interface AdminClubAdminUser {
  id: string;
  full_name: string;
  email: string;
  role: Role;
  avatar_url: string | null;
}

export interface AdminClubRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  tagline: string;
  image_url: string | null;
  text_color: string;
  emoji: string;
  admins: AdminClubAdminUser[];
}

export interface ClubsClientProps {
  initialClubs: AdminClubRow[];
  allUsers: AdminClubAdminUser[];
}

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function uploadClubCardImage(file: File, slug: string): Promise<string> {
  const compressed = await compressImageInBrowser(file, {
    maxBytes: CLUB_IMAGE_MAX_BYTES,
    maxDimension: 1200,
  });
  const ext = compressed.type === "image/webp" ? "webp" : "jpg";
  const safeSlug = slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, "") || "club";
  const path = `${safeSlug}-${Date.now()}.${ext}`;

  const supabase = createClient();
  const { error } = await supabase.storage
    .from("club-images")
    .upload(path, compressed, {
      contentType: compressed.type,
      upsert: false,
    });

  if (error) {
    throw new Error("Could not upload club image. Ensure the club-images bucket exists.");
  }

  const { data } = supabase.storage.from("club-images").getPublicUrl(path);
  return data.publicUrl;
}

export function ClubsClient({ initialClubs, allUsers }: ClubsClientProps) {
  const router = useRouter();
  const { showToast } = useToast();

  // Create club state
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [description, setDescription] = useState("");
  const [tagline, setTagline] = useState("");
  const [textColor, setTextColor] = useState(DEFAULT_CLUB_TEXT_COLOR);
  const [createImageFile, setCreateImageFile] = useState<File | null>(null);
  const [createPreviewUrl, setCreatePreviewUrl] = useState<string | null>(null);
  const [emoji, setEmoji] = useState("🍊");
  const [isCreating, setIsCreating] = useState(false);

  // Edit club dialog state
  const [editingClub, setEditingClub] = useState<AdminClubRow | null>(null);
  const [editName, setEditName] = useState("");
  const [editSlug, setEditSlug] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editTagline, setEditTagline] = useState("");
  const [editTextColor, setEditTextColor] = useState(DEFAULT_CLUB_TEXT_COLOR);
  const [editExistingImageUrl, setEditExistingImageUrl] = useState<string | null>(
    null
  );
  const [editImageFile, setEditImageFile] = useState<File | null>(null);
  const [editBlobPreviewUrl, setEditBlobPreviewUrl] = useState<string | null>(
    null
  );
  const [editEmoji, setEditEmoji] = useState("🍊");
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    return () => {
      if (createPreviewUrl) URL.revokeObjectURL(createPreviewUrl);
    };
  }, [createPreviewUrl]);

  useEffect(() => {
    return () => {
      if (editBlobPreviewUrl) URL.revokeObjectURL(editBlobPreviewUrl);
    };
  }, [editBlobPreviewUrl]);

  // Manage admins dialog state
  const [managingClub, setManagingClub] = useState<AdminClubRow | null>(null);
  const [userSearch, setUserSearch] = useState("");
  const [busyUserId, setBusyUserId] = useState<string | null>(null);

  const candidateUsers = useMemo(() => {
    if (!managingClub) return [];
    const existingIds = new Set(managingClub.admins.map((a) => a.id));
    const q = userSearch.trim().toLowerCase();
    return allUsers
      .filter((u) => !existingIds.has(u.id))
      .filter(
        (u) =>
          !q ||
          u.full_name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [allUsers, managingClub, userSearch]);

  async function handleCreateClub(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsCreating(true);
    try {
      let imageUrl: string | null = null;
      if (createImageFile) {
        imageUrl = await uploadClubCardImage(createImageFile, slug || name);
      }

      const result = await createClub({
        name,
        slug,
        description,
        tagline,
        image_url: imageUrl,
        text_color: textColor,
        emoji,
      });
      if (result.error) {
        showToast(result.error, "error");
        return;
      }
      setName("");
      setSlug("");
      setSlugTouched(false);
      setDescription("");
      setTagline("");
      setTextColor(DEFAULT_CLUB_TEXT_COLOR);
      setCreateImageFile(null);
      setCreatePreviewUrl(null);
      setEmoji("🍊");
      showToast("Club created.", "success");
      router.refresh();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not create club.",
        "error"
      );
    } finally {
      setIsCreating(false);
    }
  }

  function openEditDialog(club: AdminClubRow) {
    setEditingClub(club);
    setEditName(club.name);
    setEditSlug(club.slug);
    setEditDescription(club.description);
    setEditTagline(club.tagline ?? "");
    setEditTextColor(club.text_color || DEFAULT_CLUB_TEXT_COLOR);
    setEditExistingImageUrl(club.image_url ?? null);
    setEditImageFile(null);
    setEditBlobPreviewUrl(null);
    setEditEmoji(club.emoji);
  }

  async function handleUpdateClub(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingClub) return;
    setIsUpdating(true);
    try {
      let imageUrl = editExistingImageUrl;
      if (editImageFile) {
        imageUrl = await uploadClubCardImage(editImageFile, editSlug || editName);
      }

      const result = await updateClub({
        id: editingClub.id,
        name: editName,
        slug: editSlug,
        description: editDescription,
        tagline: editTagline,
        image_url: imageUrl,
        text_color: editTextColor,
        emoji: editEmoji,
      });
      if (result.error) {
        showToast(result.error, "error");
        return;
      }
      setEditingClub(null);
      setEditImageFile(null);
      setEditBlobPreviewUrl(null);
      showToast("Club updated.", "success");
      router.refresh();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not update club.",
        "error"
      );
    } finally {
      setIsUpdating(false);
    }
  }

  async function handleAddAdmin(clubId: string, userId: string) {
    setBusyUserId(userId);
    try {
      const result = await addClubAdmin(clubId, userId);
      if (result.error) {
        showToast(result.error, "error");
        return;
      }
      const added = allUsers.find((u) => u.id === userId);
      if (added && managingClub) {
        setManagingClub({
          ...managingClub,
          admins: [...managingClub.admins, added],
        });
      }
      showToast("Club admin added.", "success");
      router.refresh();
    } catch {
      showToast("Could not add club admin.", "error");
    } finally {
      setBusyUserId(null);
    }
  }

  async function handleRemoveAdmin(clubId: string, userId: string) {
    setBusyUserId(userId);
    try {
      const result = await removeClubAdmin(clubId, userId);
      if (result.error) {
        showToast(result.error, "error");
        return;
      }
      if (managingClub && managingClub.id === clubId) {
        setManagingClub({
          ...managingClub,
          admins: managingClub.admins.filter((a) => a.id !== userId),
        });
      }
      showToast("Club admin removed.", "success");
      router.refresh();
    } catch {
      showToast("Could not remove club admin.", "error");
    } finally {
      setBusyUserId(null);
    }
  }

  return (
    <div className="space-y-0">
      <Card flush>
        <h2 className="mb-4 text-base font-semibold text-ink">Create a club</h2>
        <form onSubmit={handleCreateClub} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Club name"
              required
              maxLength={80}
              value={name}
              onChange={(e) => {
                const next = e.target.value;
                setName(next);
                if (!slugTouched) setSlug(toSlug(next));
              }}
              disabled={isCreating}
              placeholder="e.g. Robotics Club"
            />
            <TextField
              label="Slug"
              required
              maxLength={60}
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value);
              }}
              disabled={isCreating}
              placeholder="robotics-club"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-[120px_1fr]">
            <TextField
              label="Emoji"
              maxLength={8}
              value={emoji}
              onChange={(e) => setEmoji(e.target.value)}
              disabled={isCreating}
            />
            <TextField
              label="Description"
              maxLength={300}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isCreating}
              placeholder="What this club does..."
            />
          </div>

          <ClubAppearanceFields
            inputId="create-club-image"
            name={name}
            emoji={emoji}
            tagline={tagline}
            onTaglineChange={setTagline}
            textColor={textColor}
            onTextColorChange={setTextColor}
            previewImageUrl={createPreviewUrl}
            onSelectImage={(file) => {
              if (!file) return;
              setCreateImageFile(file);
              setCreatePreviewUrl(URL.createObjectURL(file));
            }}
            onRemoveImage={() => {
              setCreateImageFile(null);
              setCreatePreviewUrl(null);
            }}
            disabled={isCreating}
          />

          <Button type="submit" isLoading={isCreating}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Create club</span>
          </Button>
        </form>
      </Card>

      {initialClubs.length === 0 ? (
        <div className="flush-stack">
          <EmptyState
            flush
            title="No clubs yet"
            description="Create the first campus club above."
            icon={<Users className="h-5 w-5" aria-hidden="true" />}
          />
        </div>
      ) : (
        <div className="flush-stack">
          {initialClubs.map((club) => (
            <Card flush key={club.id} className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-peach/60 text-2xl"
                  >
                    {club.emoji}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-ink">
                      {club.name}
                    </h3>
                    <p className="font-mono text-xs text-muted">/clubs/{club.slug}</p>
                    {club.description && (
                      <p className="mt-1 text-sm text-muted">{club.description}</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="secondary"
                    onClick={() => openEditDialog(club)}
                  >
                    <Edit2 className="h-4 w-4" aria-hidden="true" />
                    <span>Edit</span>
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setUserSearch("");
                      setManagingClub(club);
                    }}
                  >
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                    <span>Manage admins</span>
                  </Button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
                <span className="text-xs font-semibold text-muted">Admins:</span>
                {club.admins.length === 0 ? (
                  <span className="text-xs text-muted">None assigned</span>
                ) : (
                  club.admins.map((admin) => (
                    <Badge key={admin.id} variant="role">
                      {admin.full_name || admin.email}
                    </Badge>
                  ))
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Club Dialog */}
      <Dialog
        open={Boolean(editingClub)}
        onClose={() => !isUpdating && setEditingClub(null)}
        title="Edit club"
      >
        <form onSubmit={handleUpdateClub} className="space-y-4">
          <TextField
            label="Club name"
            required
            maxLength={80}
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            disabled={isUpdating}
          />
          <TextField
            label="Slug"
            required
            maxLength={60}
            value={editSlug}
            onChange={(e) => setEditSlug(e.target.value)}
            disabled={isUpdating}
          />
          <TextField
            label="Emoji"
            maxLength={8}
            value={editEmoji}
            onChange={(e) => setEditEmoji(e.target.value)}
            disabled={isUpdating}
          />
          <TextField
            label="Description"
            maxLength={300}
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            disabled={isUpdating}
          />
          <ClubAppearanceFields
            inputId="edit-club-image"
            name={editName}
            emoji={editEmoji}
            tagline={editTagline}
            onTaglineChange={setEditTagline}
            textColor={editTextColor}
            onTextColorChange={setEditTextColor}
            previewImageUrl={editBlobPreviewUrl ?? editExistingImageUrl}
            onSelectImage={(file) => {
              if (!file) return;
              setEditImageFile(file);
              setEditBlobPreviewUrl(URL.createObjectURL(file));
            }}
            onRemoveImage={() => {
              setEditImageFile(null);
              setEditBlobPreviewUrl(null);
              setEditExistingImageUrl(null);
            }}
            disabled={isUpdating}
          />
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              onClick={() => setEditingClub(null)}
              disabled={isUpdating}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={isUpdating}>
              Save changes
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Manage Club Admins Dialog */}
      <Dialog
        open={Boolean(managingClub)}
        onClose={() => !busyUserId && setManagingClub(null)}
        title={managingClub ? `Admins for ${managingClub.name}` : "Club admins"}
      >
        {managingClub && (
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted uppercase">
                Current admins
              </p>
              {managingClub.admins.length === 0 ? (
                <p className="text-sm text-muted">No admins assigned yet.</p>
              ) : (
                <ul className="space-y-2">
                  {managingClub.admins.map((admin) => (
                    <li
                      key={admin.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-line px-3 py-2"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Avatar
                          name={admin.full_name || admin.email}
                          src={admin.avatar_url}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-ink">
                            {admin.full_name || admin.email}
                          </p>
                          <p className="truncate text-xs text-muted">
                            {admin.email}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="danger"
                        isLoading={busyUserId === admin.id}
                        disabled={Boolean(busyUserId)}
                        onClick={() => handleRemoveAdmin(managingClub.id, admin.id)}
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                        <span>Remove</span>
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="space-y-2 border-t border-line pt-3">
              <TextField
                label="Add a club admin"
                placeholder="Search user by name or email..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
              />
              <ul className="max-h-48 space-y-1.5 overflow-y-auto">
                {candidateUsers.map((candidate) => (
                  <li
                    key={candidate.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-line px-3 py-2"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Avatar
                        name={candidate.full_name || candidate.email}
                        src={candidate.avatar_url}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-ink">
                          {candidate.full_name || candidate.email}
                        </p>
                        <p className="truncate text-xs text-muted">
                          {candidate.email} · {candidate.role.replace("_", " ")}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="secondary"
                      isLoading={busyUserId === candidate.id}
                      disabled={Boolean(busyUserId)}
                      onClick={() =>
                        handleAddAdmin(managingClub.id, candidate.id)
                      }
                    >
                      Add
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
