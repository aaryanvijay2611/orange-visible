// Not-found page for unknown club slugs under /clubs/[slug].
import { Users } from "lucide-react";
import { EmptyState } from "@/components/ui";

export default function ClubNotFound() {
  return (
    <div className="mx-auto max-w-md py-12">
      <EmptyState
        title="Club not found"
        description="This club does not exist or may have been removed."
        actionLabel="Browse all clubs"
        actionHref="/clubs"
        icon={<Users className="h-5 w-5" aria-hidden="true" />}
      />
    </div>
  );
}
