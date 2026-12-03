"use client";

import { useEffect, useState, type FormEvent } from "react";
import { LogoutButton } from "@/components/LogoutButton";
import { formatScore, isValidGrade } from "@/lib/grades";
import type { StudentWithGrades } from "@/lib/types";

type DraftGrades = {
  participation: string;
  quizzes: string;
  majorExams: string;
  weighted: string;
};

function emptyDraft(): DraftGrades {
  return {
    participation: "",
    quizzes: "",
    majorExams: "",
    weighted: "",
  };
}

function toDraft(student: StudentWithGrades): DraftGrades {
  return {
    participation:
      student.grades.participation === null
        ? ""
        : String(student.grades.participation),
    quizzes:
      student.grades.quizzes === null ? "" : String(student.grades.quizzes),
    majorExams:
      student.grades.majorExams === null
        ? ""
        : String(student.grades.majorExams),
    weighted:
      student.grades.weighted === null ? "" : String(student.grades.weighted),
  };
}

function parseScore(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  if (Number.isNaN(num)) return Number.NaN;
  return num;
}

export function AdminDashboard({ adminName }: { adminName: string }) {
  const [students, setStudents] = useState<StudentWithGrades[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const [newUsername, setNewUsername] = useState("");
  const [newStudentId, setNewStudentId] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [creating, setCreating] = useState(false);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<DraftGrades>(emptyDraft());
  const [savingGrades, setSavingGrades] = useState(false);

  const [resetPassword, setResetPassword] = useState("");
  const [resetting, setResetting] = useState(false);

  const selected = students.find((s) => s.id === selectedId) ?? null;

  async function loadStudents() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/students");
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Failed to load students.");
        return;
      }
      setStudents(data.students);
    } catch {
      setError("Failed to load students.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadStudents();
  }, []);

  useEffect(() => {
    if (selected) {
      setDraft(toDraft(selected));
      setResetPassword("");
    } else {
      setDraft(emptyDraft());
    }
  }, [selectedId]); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
    setCreating(true);
    setMessage(null);
    setError(null);

    try {
      const response = await fetch("/api/admin/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: newUsername,
          studentId: newStudentId,
          password: newPassword,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Failed to create student.");
        return;
      }

      setStudents((prev) => [...prev, data.student]);
      setSelectedId(data.student.id);
      setNewUsername("");
      setNewStudentId("");
      setNewPassword("");
      setMessage(`Created account for ${data.student.username}.`);
    } catch {
      setError("Failed to create student.");
    } finally {
      setCreating(false);
    }
  }

  async function handleSaveGrades(event: FormEvent) {
    event.preventDefault();
    if (!selected) return;

    const participation = parseScore(draft.participation);
    const quizzes = parseScore(draft.quizzes);
    const majorExams = parseScore(draft.majorExams);
    const weighted = parseScore(draft.weighted);

    if ([participation, quizzes, majorExams, weighted].some(Number.isNaN)) {
      setError("Scores must be valid numbers (or left blank).");
      return;
    }

    if (
      ![participation, quizzes, majorExams, weighted].every(isValidGrade)
    ) {
      setError("Scores must be between 1.0 and 5.0 (or left blank).");
      return;
    }

    setSavingGrades(true);
    setMessage(null);
    setError(null);

    try {
      const response = await fetch(`/api/admin/students/${selected.id}/grades`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          participation,
          quizzes,
          majorExams,
          weighted,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Failed to save grades.");
        return;
      }

      setStudents((prev) =>
        prev.map((student) =>
          student.id === selected.id
            ? { ...student, grades: data.grades }
            : student,
        ),
      );
      setMessage(`Saved grades for ${selected.username}.`);
    } catch {
      setError("Failed to save grades.");
    } finally {
      setSavingGrades(false);
    }
  }

  async function handleResetPassword(event: FormEvent) {
    event.preventDefault();
    if (!selected) return;

    setResetting(true);
    setMessage(null);
    setError(null);

    try {
      const response = await fetch(
        `/api/admin/students/${selected.id}/password`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password: resetPassword }),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Failed to reset password.");
        return;
      }

      setResetPassword("");
      setMessage(`Password updated for ${selected.username}.`);
    } catch {
      setError("Failed to reset password.");
    } finally {
      setResetting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl">
      <header className="admin-header-card mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="brand-mark shrink-0" aria-hidden>
            GS
          </span>
          <div className="min-w-0">
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-[var(--gold)]">
              Instructor console · 1.0–5.0 scale
            </p>
            <h1 className="mt-1 py-0.5 font-[family-name:var(--font-display)] text-3xl font-extrabold leading-normal tracking-tight text-[var(--ticket)] sm:text-4xl">
              GradeScratch Admin
            </h1>
            <p className="mt-2 text-sm text-[var(--mist)]">
              Signed in as {adminName}. Manage student accounts and tentative
              grades.
            </p>
          </div>
        </div>
        <LogoutButton tone="onDark" />
      </header>

      {error ? <p className="alert-error mb-4">{error}</p> : null}
      {message ? <p className="alert-success mb-4">{message}</p> : null}

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <section className="admin-panel">
          <div className="admin-panel-title">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold tracking-wide text-[var(--ink)]">
              Students
            </h2>
          </div>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            Select a student to edit grades or reset their password.
          </p>

          <div className="table-wrap mt-4">
            {loading ? (
              <p className="p-4 text-sm text-[var(--ink-muted)]">Loading…</p>
            ) : students.length === 0 ? (
              <p className="p-4 text-sm text-[var(--ink-muted)]">
                No students yet. Create one below.
              </p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr>
                    <th className="px-3 py-2.5 font-semibold">Username</th>
                    <th className="px-3 py-2.5 font-semibold">Student ID</th>
                    <th className="px-3 py-2.5 font-semibold">Weighted</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr
                      key={student.id}
                      onClick={() => setSelectedId(student.id)}
                      className={`cursor-pointer border-t border-[var(--ink-faint)] transition ${
                        selectedId === student.id
                          ? "table-row-active"
                          : "hover:bg-[var(--ticket-shade)]"
                      }`}
                    >
                      <td className="px-3 py-2.5 font-medium text-[var(--ink)]">
                        {student.username}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-[var(--ink-muted)]">
                        {student.studentId}
                      </td>
                      <td className="px-3 py-2.5 font-semibold text-[var(--felt-mid)]">
                        {formatScore(student.grades.weighted)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <form onSubmit={handleCreate} className="mt-6 space-y-3 border-t border-dashed border-[var(--ink-faint)] pt-5">
            <h3 className="font-[family-name:var(--font-display)] text-lg text-[var(--ink)]">
              Add student
            </h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                required
                placeholder="Username"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                className="admin-input"
              />
              <input
                required
                placeholder="Student ID"
                value={newStudentId}
                onChange={(e) => setNewStudentId(e.target.value)}
                className="admin-input"
              />
              <input
                required
                type="password"
                placeholder="Temp password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="admin-input"
              />
            </div>
            <button type="submit" disabled={creating} className="admin-button">
              {creating ? "Creating…" : "Create account"}
            </button>
          </form>
        </section>

        <section className="admin-panel">
          <div className="admin-panel-title">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold tracking-wide text-[var(--ink)]">
              Grade editor
            </h2>
          </div>

          {!selected ? (
            <p className="mt-3 text-sm text-[var(--ink-muted)]">
              Choose a student from the list to enter or update grades.
            </p>
          ) : (
            <>
              <p className="mt-2 text-sm text-[var(--ink-muted)]">
                Editing{" "}
                <strong className="text-[var(--ink)]">{selected.username}</strong>{" "}
                ({selected.studentId})
              </p>

              <form onSubmit={handleSaveGrades} className="mt-4 space-y-3">
                {(
                  [
                    ["participation", "Class Participation"],
                    ["quizzes", "Quizzes"],
                    ["majorExams", "Major Examinations"],
                    ["weighted", "Weighted Grade"],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="flex flex-col gap-1 text-sm">
                    <span className="font-semibold text-[var(--ink)]">
                      {label}
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      step="0.01"
                      value={draft[key]}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, [key]: e.target.value }))
                      }
                      className="admin-input"
                      placeholder="1.00 – 5.00"
                    />
                  </label>
                ))}
                <button
                  type="submit"
                  disabled={savingGrades}
                  className="admin-button"
                >
                  {savingGrades ? "Saving…" : "Save grades"}
                </button>
              </form>

              <form
                onSubmit={handleResetPassword}
                className="mt-8 space-y-3 border-t border-dashed border-[var(--ink-faint)] pt-5"
              >
                <h3 className="font-[family-name:var(--font-display)] text-lg text-[var(--ink)]">
                  Reset password
                </h3>
                <input
                  required
                  type="password"
                  minLength={8}
                  placeholder="New password (8+ chars)"
                  value={resetPassword}
                  onChange={(e) => setResetPassword(e.target.value)}
                  className="admin-input"
                />
                <button type="submit" disabled={resetting} className="admin-button-secondary">
                  {resetting ? "Updating…" : "Update password"}
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
