// Not-found page shown when a non-admin accesses /admin routes.
import { Shield } from "lucide-react";
import { EmptyState } from "@/components/ui";

export default function AdminNotFound() {
  return (
    <div className="mx-auto max-w-md py-12">
      <EmptyState
        title="Page not found"
        description="This page is not available."
        actionLabel="Back to Home"
        actionHref="/"
        icon={<Shield className="h-5 w-5" aria-hidden="true" />}
      />
    </div>
  );
}
