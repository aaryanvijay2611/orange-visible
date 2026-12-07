// Community rules page (draft awaiting founder/admin review and approval).
import Link from "next/link";

const DRAFT_RULES = [
  {
    title: "1. Treat everyone with respect",
    body: "Be kind and constructive in projects, creative showcases, and campus discussions.",
  },
  {
    title: "2. No harassment, hate speech, or bullying",
    body: "Personal attacks, discrimination, or targeted harassment are never allowed on ORANGE.",
  },
  {
    title: "3. Protect privacy",
    body: "Do not share private phone numbers, addresses, screenshots of private chats, or personal details about others without consent.",
  },
  {
    title: "4. Official content is for authorised publishers only",
    body: "Only faculty and admins can publish Official notices. Never impersonate college staff, clubs, or official announcements.",
  },
  {
    title: "5. How reporting works",
    body: "Any member can report a post once if it breaks these rules. Moderators (admins) review every report and may hide, remove, or retract posts.",
  },
] as const;

export default function RulesPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-5 py-10">
      <div className="rounded-xl border border-deep-orange/40 bg-peach/60 px-4 py-3 text-sm text-ink">
        <strong>Draft notice:</strong> These community rules are a draft and must be reviewed and approved by the project owner.
      </div>

      <section className="rounded-2xl border border-line bg-cream p-6 shadow-xs">
        <header className="mb-6 space-y-1.5">
          <span className="inline-block rounded-full bg-dark-green/10 px-3 py-1 text-xs font-semibold text-dark-green">
            Community Guidelines
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            ORANGE Community Rules
          </h1>
          <p className="text-sm text-muted">
            Simple standards to keep campus announcements trustworthy and student spaces welcoming.
          </p>
        </header>

        <ol className="space-y-4">
          {DRAFT_RULES.map((rule) => (
            <li
              key={rule.title}
              className="rounded-xl border border-line bg-peach/20 p-4"
            >
              <h2 className="text-sm font-semibold text-ink">{rule.title}</h2>
              <p className="mt-1 text-sm text-muted">{rule.body}</p>
            </li>
          ))}
        </ol>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/onboarding"
            className="inline-flex min-h-[44px] items-center rounded-xl bg-deep-orange px-4 py-2.5 text-sm font-semibold text-cream transition-colors duration-150 hover:bg-deep-orange/90"
          >
            Back to onboarding
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center rounded-xl border border-line px-4 py-2.5 text-sm font-medium text-ink transition-colors duration-150 hover:bg-peach/40"
          >
            Go to home
          </Link>
        </div>
      </section>
    </main>
  );
}
