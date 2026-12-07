// Community rules page styled in a frosted glass panel (draft awaiting owner approval).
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
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-5 px-5 py-10">
      <div className="rounded-[16px] border border-[var(--pill-orange-border)] bg-[var(--pill-orange-bg)] px-4 py-3 text-sm text-[var(--text)]">
        <strong>Draft notice:</strong> These community rules are a draft and must be reviewed and approved by the project owner.
      </div>

      <section className="glass-panel rounded-[26px] p-6 sm:p-7">
        <header className="mb-6 space-y-2">
          <span className="inline-block rounded-full border border-[var(--pill-green-border)] bg-[var(--pill-green-bg)] px-3 py-1 text-[10px] font-extrabold tracking-wider text-[var(--pill-green-text)] uppercase">
            Community Guidelines
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">
            ORANGE Community Rules
          </h1>
          <p className="text-sm text-[var(--muted)]">
            Simple standards to keep campus announcements trustworthy and student spaces welcoming.
          </p>
        </header>

        <ol className="space-y-3">
          {DRAFT_RULES.map((rule) => (
            <li
              key={rule.title}
              className="orange-card rounded-[16px] p-4"
            >
              <h2 className="text-sm font-bold text-[var(--text)]">{rule.title}</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">{rule.body}</p>
            </li>
          ))}
        </ol>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/onboarding"
            className="orange-create-btn inline-flex min-h-[44px] items-center rounded-[14px] px-4 py-2.5 text-sm font-extrabold transition-all duration-150 hover:brightness-105"
          >
            Back to onboarding
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center rounded-[14px] border border-[var(--line-strong)] bg-[var(--panel-soft)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] transition-colors duration-150 hover:bg-[var(--panel-strong)]"
          >
            Go to home
          </Link>
        </div>
      </section>
    </main>
  );
}
