import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ScratchTicket } from "@/components/ScratchTicket";
import { requireSession } from "@/lib/auth";
import { toGradeRemark } from "@/lib/grades";
import { getSupabaseAdmin } from "@/lib/supabase";
import type { GradeRecord } from "@/lib/types";

export default function StudentPage() {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 items-center justify-center px-4 py-12 text-[var(--mist)]">
          Preparing your ticket…
        </main>
      }
    >
      <StudentPageContent />
    </Suspense>
  );
}

async function StudentPageContent() {
  const session = await requireSession("student");
  if (!session) {
    redirect("/login");
  }

  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from("grades")
    .select("*")
    .eq("user_id", session.id)
    .maybeSingle();

  const grade = data as GradeRecord | null;

  const sections = [
    {
      key: "participation" as const,
      label: "Class Participation",
      score: grade?.participation_score ?? null,
      remark: toGradeRemark(grade?.participation_score),
    },
    {
      key: "quizzes" as const,
      label: "Quizzes",
      score: grade?.quizzes_score ?? null,
      remark: toGradeRemark(grade?.quizzes_score),
    },
    {
      key: "majorExams" as const,
      label: "Major Examinations",
      score: grade?.major_exams_score ?? null,
      remark: toGradeRemark(grade?.major_exams_score),
    },
    {
      key: "weighted" as const,
      label: "Weighted Grade",
      score: grade?.weighted_score ?? null,
      remark: toGradeRemark(grade?.weighted_score),
    },
  ];

  return (
    <main className="flex flex-1 px-4 py-8 sm:py-12">
      <ScratchTicket
        username={session.username}
        studentId={session.studentId}
        sections={sections}
      />
    </main>
  );
}
