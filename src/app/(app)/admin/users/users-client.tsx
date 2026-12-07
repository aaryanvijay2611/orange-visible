// Client UI for /admin/users: search users by name/email and change roles with confirmation dialog.
"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import type { Role } from "@/types/database";
import { changeUserRole } from "@/app/(app)/admin/actions";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Dialog,
  EmptyState,
  Select,
  TextField,
  useToast,
} from "@/components/ui";

export interface AdminUserRow {
  id: string;
  full_name: string;
  email: string;
  role: Role;
  avatar_url: string | null;
  created_at: string;
}

export interface UsersClientProps {
  initialUsers: AdminUserRow[];
  currentAdminId: string;
}

const ROLE_OPTIONS: Array<{ value: Role; label: string }> = [
  { value: "student", label: "Student" },
  { value: "club_admin", label: "Club Admin" },
  { value: "faculty", label: "Faculty" },
  { value: "admin", label: "Admin" },
];

export function UsersClient({
  initialUsers,
  currentAdminId,
}: UsersClientProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [users, setUsers] = useState<AdminUserRow[]>(initialUsers);
  const [search, setSearch] = useState("");
  const [pendingTarget, setPendingTarget] = useState<AdminUserRow | null>(null);
  const [pendingRole, setPendingRole] = useState<Role>("student");
  const [isSaving, setIsSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.full_name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
    );
  }, [users, search]);

  const adminCount = useMemo(
    () => users.filter((u) => u.role === "admin").length,
    [users]
  );

  function requestRoleChange(user: AdminUserRow, nextRole: Role) {
    if (nextRole === user.role) return;

    if (user.id === currentAdminId) {
      showToast("You cannot change your own role.", "error");
      return;
    }

    if (user.role === "admin" && nextRole !== "admin" && adminCount <= 1) {
      showToast("Cannot demote the last remaining admin.", "error");
      return;
    }

    setPendingTarget(user);
    setPendingRole(nextRole);
  }

  async function handleConfirmRoleChange() {
    if (!pendingTarget) return;
    setIsSaving(true);
    try {
      const result = await changeUserRole(pendingTarget.id, pendingRole);
      if (result.error) {
        showToast(result.error, "error");
        return;
      }

      setUsers((prev) =>
        prev.map((u) =>
          u.id === pendingTarget.id ? { ...u, role: pendingRole } : u
        )
      );
      showToast(
        `Updated ${pendingTarget.full_name || pendingTarget.email} to ${pendingRole.replace("_", " ")}.`,
        "success"
      );
      setPendingTarget(null);
      router.refresh();
    } catch {
      showToast("Could not update role. Please try again.", "error");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="max-w-md px-4 md:px-6">
        <TextField
          label="Search users"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="flush-stack">
          <EmptyState
            flush
            title="No matching users"
            description="Try a different name or email search."
            icon={<Search className="h-5 w-5" aria-hidden="true" />}
          />
        </div>
      ) : (
        <div className="flush-stack">
          {filtered.map((user) => {
            const isSelf = user.id === currentAdminId;
            return (
              <Card
                flush
                key={user.id}
                className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar
                    name={user.full_name || user.email}
                    src={user.avatar_url}
                    size="md"
                  />
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-ink">
                        {user.full_name || "Unnamed user"}
                      </p>
                      <Badge
                        variant={
                          user.role === "admin"
                            ? "admin"
                            : user.role === "faculty"
                              ? "faculty"
                              : "role"
                        }
                      >
                        {user.role.replace("_", " ")}
                      </Badge>
                      {isSelf && <Badge variant="neutral">You</Badge>}
                    </div>
                    <p className="truncate text-xs text-muted">{user.email}</p>
                    <p className="text-xs text-muted">
                      Joined{" "}
                      {new Intl.DateTimeFormat("en-IN", {
                        dateStyle: "medium",
                      }).format(new Date(user.created_at))}
                    </p>
                  </div>
                </div>

                <div className="w-full sm:w-48">
                  <Select
                    label="Role"
                    aria-label={`Role for ${user.full_name || user.email}`}
                    value={user.role}
                    onChange={(e) =>
                      requestRoleChange(user, e.target.value as Role)
                    }
                    options={ROLE_OPTIONS}
                  />
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog
        open={Boolean(pendingTarget)}
        onClose={() => !isSaving && setPendingTarget(null)}
        title="Confirm role change"
        description={
          pendingTarget
            ? `Change ${pendingTarget.full_name || pendingTarget.email} from ${pendingTarget.role.replace("_", " ")} to ${pendingRole.replace("_", " ")}?`
            : undefined
        }
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button
            variant="secondary"
            onClick={() => setPendingTarget(null)}
            disabled={isSaving}
          >
            Cancel
          </Button>
          <Button isLoading={isSaving} onClick={handleConfirmRoleChange}>
            Confirm change
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
