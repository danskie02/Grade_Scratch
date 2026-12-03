import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { toGradeRemark } from "@/lib/grades";
import { getSupabaseAdmin } from "@/lib/supabase";
import type { GradeRecord } from "@/lib/types";

export async function GET() {
  const session = await requireSession("student");
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();

  const { data, error } = await supabase
    .from("grades")
    .select("*")
    .eq("user_id", session.id)
    .maybeSingle();

  if (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to load grades." },
      { status: 500 },
    );
  }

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

  return NextResponse.json({
    student: {
      username: session.username,
      studentId: session.studentId,
    },
    sections,
  });
}
