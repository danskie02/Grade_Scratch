import { LoginForm } from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 sm:py-12 lg:px-10">
      <div className="ticket-shell login-shell w-full max-w-5xl overflow-visible">
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:items-center">
          <section className="login-brand min-w-0">
            <div className="flex items-center gap-3">
              <span className="brand-mark shrink-0" aria-hidden>
                GS
              </span>
              <p className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-[var(--gold-deep)]">
                Course portal
              </p>
            </div>

            <h1 className="mt-4 font-[family-name:var(--font-display)] text-[clamp(2rem,4.5vw,3.5rem)] font-extrabold leading-[1.05] tracking-tight text-[var(--ink)] break-words">
              Grade
              Scratch
            </h1>

            <p className="mt-3 max-w-md text-base font-semibold text-[var(--felt-mid)]">
              Tentative grades, revealed with a scratch.
            </p>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--ink-muted)]">
              Sign in with the username, student ID, and password assigned by
              your instructor. A surprise is waiting for you.
            </p>

            <ul className="mt-6 hidden gap-2 text-sm text-[var(--ink-muted)] sm:grid">
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                Class Participation
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--gold)]" />
                Quizzes
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-hot)]" />
                Major Examinations
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--felt-mid)]" />
                Weighted Grade
              </li>
            </ul>
          </section>

          <section className="login-form-panel min-w-0 rounded-xl border border-[var(--ink-faint)] bg-white/80 p-5 sm:p-6">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[var(--ink)]">
              Sign in
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              Use your assigned credentials to continue.
            </p>
            <div className="mt-5">
              <LoginForm />
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
