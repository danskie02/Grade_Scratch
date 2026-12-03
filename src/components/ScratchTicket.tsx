"use client";

import { useEffect, useState } from "react";
import { ScratchCard } from "@/components/ScratchCard";
import { LogoutButton } from "@/components/LogoutButton";

type GradeSection = {
  key: "participation" | "quizzes" | "majorExams" | "weighted";
  label: string;
  score: number | null;
  remark: string | null;
};

type ScratchTicketProps = {
  username: string;
  studentId: string;
  sections: GradeSection[];
};

export function ScratchTicket({
  username,
  studentId,
  sections,
}: ScratchTicketProps) {
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    try {
      sessionStorage.removeItem(`gradescratch:revealed:${studentId}`);
    } catch {
      // ignore storage errors
    }
  }, [studentId]);

  const revealedCount = sections.filter((s) => revealed[s.key]).length;
  const allRevealed = revealedCount === sections.length && sections.length > 0;
  const progressPct =
    sections.length === 0 ? 0 : (revealedCount / sections.length) * 100;

  useEffect(() => {
    if (allRevealed) {
      setShowConfetti(true);
      const timer = window.setTimeout(() => setShowConfetti(false), 2800);
      return () => window.clearTimeout(timer);
    }
  }, [allRevealed]);

  function markRevealed(key: string) {
    setRevealed((prev) => ({ ...prev, [key]: true }));
  }

  return (
    <div className="relative mx-auto w-full max-w-4xl">
      {showConfetti ? <div className="confetti-burst" aria-hidden /> : null}

      <div className="ticket-shell">
        <header className="mb-6 flex flex-col gap-4 border-b border-dashed border-[var(--gold-deep)] pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="brand-mark shrink-0" aria-hidden>
              GS
            </span>
            <div className="min-w-0">
              <p className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-[var(--gold-deep)]">
                Tentative grade ticket
              </p>
              <h1 className="mt-1 py-0.5 font-[family-name:var(--font-display)] text-3xl font-extrabold leading-normal tracking-tight text-[var(--ink)] sm:text-4xl">
                Grade Scratch
              </h1>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">
                Scratch each panel to reveal your scores, {username}.
              </p>
            </div>
          </div>
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <p className="id-badge">ID {studentId}</p>
            <LogoutButton />
          </div>
        </header>

        <div className="mb-5">
          <div className="mb-2 flex items-center justify-between gap-3 text-sm">
            <span className="font-semibold text-[var(--ink)]">
              {revealedCount} of {sections.length} panels revealed
            </span>
            <span className="text-[var(--ink-muted)]">
              {Math.round(progressPct)}%
            </span>
          </div>
          <div className="progress-track" aria-hidden>
            <div
              className="progress-fill"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {sections.map((section, index) => (
            <ScratchCard
              key={section.key}
              label={section.label}
              score={section.score}
              remark={section.remark}
              revealed={Boolean(revealed[section.key])}
              onRevealed={() => markRevealed(section.key)}
              delayMs={index * 80}
            />
          ))}
        </div>

        {allRevealed ? (
          <p className="mt-6 text-center font-[family-name:var(--font-display)] text-xl font-bold tracking-wide text-[var(--felt-mid)]">
            All grades revealed — good luck with finals!
          </p>
        ) : (
          <p className="mt-6 text-center text-sm text-[var(--ink-muted)]">
            Drag or swipe across the silver foil. Refreshing the page will hide
            the panels again.
          </p>
        )}
      </div>
    </div>
  );
}
