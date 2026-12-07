// Server-guarded Admin layout: calls requireAdminPage() so non-admins receive notFound().
import { Suspense, type ReactNode } from "react";
import { requireAdminPage } from "@/lib/auth/admin";
import { AdminTabs } from "@/components/admin/admin-tabs";
import { Badge, Skeleton } from "@/components/ui";

export const instant = false;

async function AdminGuard({ children }: { children: ReactNode }) {
  await requireAdminPage();

  return (
    <div className="glass-panel flex-1 overflow-hidden">
      <div className="space-y-5 px-4 pt-4 pb-4 md:px-6 md:pt-6 md:pb-5">
        <header className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">
              Admin Dashboard
            </h1>
            <Badge variant="admin">Admin only</Badge>
          </div>
          <p className="text-sm text-[var(--muted)]">
            Manage campus roles, clubs, and moderation.
          </p>
        </header>

        <AdminTabs />
      </div>

      {children}
    </div>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-10 w-56" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      }
    >
      <AdminGuard>{children}</AdminGuard>
    </Suspense>
  );
}
