// Login page for ORANGE styled as a centered frosted glass card with the leaf wordmark.
import { BrandWordmark } from "@/components/ui/brand-wordmark";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 py-10">
      <section className="glass-panel rounded-[26px] p-6 sm:p-7">
        <header className="mb-6 space-y-2">
          <div className="flex items-center justify-between gap-3">
            <BrandWordmark size="md" />
            <span className="inline-block rounded-full border border-[var(--pill-green-border)] bg-[var(--pill-green-bg)] px-3 py-1 text-[10px] font-extrabold tracking-wider text-[var(--pill-green-text)] uppercase">
              Campus Access
            </span>
          </div>
          <h1 className="pt-2 text-2xl font-bold tracking-tight text-[var(--text)]">
            Sign in to ORANGE
          </h1>
          <p className="text-sm text-[var(--muted)]">
            Official college updates and student hangout space.
          </p>
        </header>

        <LoginForm />
      </section>
    </main>
  );
}
