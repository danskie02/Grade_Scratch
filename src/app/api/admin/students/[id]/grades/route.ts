import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { GRADE_MAX, GRADE_MIN } from "@/lib/grades";
import { getSupabaseAdmin } from "@/lib/supabase";
import type { GradeRecord } from "@/lib/types";

const scoreSchema = z
  .union([z.number(), z.null()])
  .refine((v) => v === null || (v >= GRADE_MIN && v <= GRADE_MAX), {
    message: `Scores must be between ${GRADE_MIN}.0 and ${GRADE_MAX}.0.`,
  });

const gradesSchema = z.object({
  participation: scoreSchema,
  quizzes: scoreSchema,
  majorExams: scoreSchema,
  weighted: scoreSchema,
});

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: Request, context: RouteContext) {
  const session = await requireSession("admin");
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  try {
    const body = await request.json();
    const parsed = gradesSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "All scores must be numbers from 1.0–5.0 or empty." },
        { status: 400 },
      );
    }

    const supabase = getSupabaseAdmin();

    const { data: student, error: studentError } = await supabase
      .from("users")
      .select("id")
      .eq("id", id)
      .eq("role", "student")
      .maybeSingle();

    if (studentError || !student) {
      return NextResponse.json({ error: "Student not found." }, { status: 404 });
    }

    const payload = {
      user_id: id,
      participation_score: parsed.data.participation,
      quizzes_score: parsed.data.quizzes,
      major_exams_score: parsed.data.majorExams,
      weighted_score: parsed.data.weighted,
    };

    const { data, error } = await supabase
      .from("grades")
      .upsert(payload, { onConflict: "user_id" })
      .select("*")
      .single();

    if (error) {
      console.error(error);
      return NextResponse.json(
        { error: "Failed to save grades." },
        { status: 500 },
      );
    }

    const grade = data as GradeRecord;

    return NextResponse.json({
      grades: {
        participation: grade.participation_score,
        quizzes: grade.quizzes_score,
        majorExams: grade.major_exams_score,
        weighted: grade.weighted_score,
        updatedAt: grade.updated_at,
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to save grades." },
      { status: 500 },
    );
  }
}
