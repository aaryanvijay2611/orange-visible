// Shared ResearchPaperManager component for adding and removing research papers (faculty & admin).
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, ExternalLink, Plus, Trash2 } from "lucide-react";
import { AnimatePresence } from "motion/react";
import type { ResearchPaper } from "@/types/database";
import { MotionFeedItem } from "@/components/motion/primitives";
import {
  addResearchPaper,
  removeResearchPaper,
} from "@/lib/research/actions";
import { RESEARCH_CATEGORIES } from "@/lib/research/constants";
import {
  Badge,
  Button,
  Card,
  Dialog,
  EmptyState,
  Select,
  TextField,
  useToast,
} from "@/components/ui";

export interface ResearchManagerProps {
  initialPapers: ResearchPaper[];
  canManage: boolean;
  showAddForm?: boolean;
  onAddedRedirectTo?: string;
  flush?: boolean;
}

export function ResearchManager({
  initialPapers,
  canManage,
  showAddForm = true,
  onAddedRedirectTo,
  flush = false,
}: ResearchManagerProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [papers, setPapers] = useState<ResearchPaper[]>(initialPapers);

  const [title, setTitle] = useState("");
  const [authors, setAuthors] = useState("");
  const [year, setYear] = useState("2025");
  const [category, setCategory] = useState<string>(RESEARCH_CATEGORIES[0]);
  const [summary, setSummary] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const [removingPaper, setRemovingPaper] = useState<ResearchPaper | null>(null);
  const [isRemoving, setIsRemoving] = useState(false);

  async function handleAdd(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsAdding(true);
    try {
      const result = await addResearchPaper({
        title,
        authors,
        year: Number(year),
        category,
        summary,
        linkUrl,
      });

      if (result.error) {
        showToast(result.error, "error");
        return;
      }

      setTitle("");
      setAuthors("");
      setYear("2025");
      setSummary("");
      setLinkUrl("");
      showToast("Research paper added.", "success");
      if (onAddedRedirectTo) {
        router.push(onAddedRedirectTo);
      }
      router.refresh();
    } catch {
      showToast("Could not add research paper.", "error");
    } finally {
      setIsAdding(false);
    }
  }

  async function handleConfirmRemove() {
    if (!removingPaper) return;
    setIsRemoving(true);
    try {
      const result = await removeResearchPaper(removingPaper.id);
      if (result.error) {
        showToast(result.error, "error");
        return;
      }
      setPapers((prev) => prev.filter((p) => p.id !== removingPaper.id));
      showToast("Research paper removed.", "success");
      setRemovingPaper(null);
      router.refresh();
    } catch {
      showToast("Could not remove research paper.", "error");
    } finally {
      setIsRemoving(false);
    }
  }

  return (
    <div className={flush ? "space-y-0" : "space-y-6"}>
      {canManage && showAddForm && (
        <Card flush={flush}>
          <h2 className="mb-4 text-base font-bold text-[var(--text)]">
            Add a research paper
          </h2>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                label="Title"
                required
                maxLength={200}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={isAdding}
                placeholder="Attention Is All You Need"
              />
              <TextField
                label="Authors"
                required
                maxLength={200}
                value={authors}
                onChange={(e) => setAuthors(e.target.value)}
                disabled={isAdding}
                placeholder="Vaswani et al."
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <TextField
                label="Year"
                type="number"
                required
                min={1900}
                max={2100}
                value={year}
                onChange={(e) => setYear(e.target.value)}
                disabled={isAdding}
              />
              <Select
                label="Category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={isAdding}
                options={RESEARCH_CATEGORIES.map((c) => ({
                  value: c,
                  label: c,
                }))}
              />
              <TextField
                label="Original link"
                type="url"
                required
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                disabled={isAdding}
                placeholder="https://arxiv.org/abs/..."
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="paper-summary"
                className="block text-xs font-bold text-[var(--muted)]"
              >
                Summary
              </label>
              <textarea
                id="paper-summary"
                rows={3}
                required
                maxLength={1000}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                disabled={isAdding}
                placeholder="Key takeaway in 2–3 sentences..."
                className="w-full rounded-[12px] border border-[var(--line-strong)] bg-[var(--field-bg)] px-3.5 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--muted-2)] focus:border-[var(--orange)] focus:shadow-[0_0_0_3px_var(--focus-ring-soft)] focus:outline-none disabled:opacity-60"
              />
            </div>

            <Button type="submit" isLoading={isAdding}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add paper</span>
            </Button>
          </form>
        </Card>
      )}

      {papers.length === 0 ? (
        <EmptyState
          flush={flush}
          title="No research papers yet"
          description="Faculty and admins can curate papers for the AI research hub."
          icon={<BookOpen className="h-5 w-5" aria-hidden="true" />}
        />
      ) : (
        <div className={flush ? "flush-stack" : "space-y-3"}>
          <AnimatePresence initial={false}>
            {papers.map((paper, idx) => (
              <MotionFeedItem key={paper.id} index={idx}>
                <Card flush={flush} className="space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="club">{paper.category}</Badge>
                        <Badge variant="role">{paper.year}</Badge>
                      </div>
                      <h3 className="text-base font-bold text-[var(--text)]">
                        {paper.title}
                      </h3>
                      <p className="text-xs text-[var(--muted-2)]">{paper.authors}</p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <a
                        href={paper.link_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] border border-[var(--line-strong)] bg-[var(--panel-soft)] px-3.5 py-2 text-xs font-bold text-[var(--text)] transition-colors duration-150 hover:bg-[var(--panel-strong)]"
                      >
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        <span>Read original paper</span>
                      </a>

                      {canManage && (
                        <Button
                          variant="danger"
                          onClick={() => setRemovingPaper(paper)}
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                          <span>Remove</span>
                        </Button>
                      )}
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-[var(--muted)]">
                    {paper.summary}
                  </p>
                </Card>
              </MotionFeedItem>
            ))}
          </AnimatePresence>
        </div>
      )}

      <Dialog
        open={Boolean(removingPaper)}
        onClose={() => !isRemoving && setRemovingPaper(null)}
        title="Remove research paper?"
        description={
          removingPaper ? `Remove "${removingPaper.title}"?` : undefined
        }
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button
            variant="secondary"
            onClick={() => setRemovingPaper(null)}
            disabled={isRemoving}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            isLoading={isRemoving}
            onClick={handleConfirmRemove}
          >
            Remove
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
