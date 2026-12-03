import { NextResponse } from "next/server";
import { z } from "zod";
import { hashPassword, requireSession } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";
import type { GradeRecord, StudentWithGrades, UserRecord } from "@/lib/types";

const createStudentSchema = z.object({
  username: z.string().trim().min(3).max(64),
  studentId: z.string().trim().min(3).max(64),
  password: z.string().min(8).max(128),
});

function mapStudent(
  user: UserRecord,
  grade: GradeRecord | null | undefined,
): StudentWithGrades {
  return {
    id: user.id,
    username: user.username,
    studentId: user.student_id,
    createdAt: user.created_at,
    grades: {
      participation: grade?.participation_score ?? null,
      quizzes: grade?.quizzes_score ?? null,
      majorExams: grade?.major_exams_score ?? null,
      weighted: grade?.weighted_score ?? null,
      updatedAt: grade?.updated_at ?? null,
    },
  };
}

export async function GET() {
  const session = await requireSession("admin");
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();

  const { data: users, error: usersError } = await supabase
    .from("users")
    .select("*")
    .eq("role", "student")
    .order("created_at", { ascending: true });

  if (usersError) {
    console.error(usersError);
    return NextResponse.json(
      { error: "Failed to load students." },
      { status: 500 },
    );
  }

  const studentUsers = (users ?? []) as UserRecord[];
  const ids = studentUsers.map((u) => u.id);

  let grades: GradeRecord[] = [];
  if (ids.length > 0) {
    const { data: gradeRows, error: gradesError } = await supabase
      .from("grades")
      .select("*")
      .in("user_id", ids);

    if (gradesError) {
      console.error(gradesError);
      return NextResponse.json(
        { error: "Failed to load grades." },
        { status: 500 },
      );
    }
    grades = (gradeRows ?? []) as GradeRecord[];
  }

  const gradeByUser = new Map(grades.map((g) => [g.user_id, g]));
  const students = studentUsers.map((user) =>
    mapStudent(user, gradeByUser.get(user.id)),
  );

  return NextResponse.json({ students });
}

export async function POST(request: Request) {
  const session = await requireSession("admin");
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createStudentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Provide a valid username, student ID, and password (8+ chars)." },
        { status: 400 },
      );
    }

    const { username, studentId, password } = parsed.data;
    const supabase = getSupabaseAdmin();
    const passwordHash = await hashPassword(password);

    const { data: created, error } = await supabase
      .from("users")
      .insert({
        username,
        student_id: studentId,
        password_hash: passwordHash,
        role: "student",
      })
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { error: "Username or student ID already exists." },
          { status: 409 },
        );
      }
      console.error(error);
      return NextResponse.json(
        { error: "Failed to create student." },
        { status: 500 },
      );
    }

    const user = created as UserRecord;

    const { error: gradeError } = await supabase.from("grades").insert({
      user_id: user.id,
    });

    if (gradeError) {
      console.error(gradeError);
    }

    return NextResponse.json(
      { student: mapStudent(user, null) },
      { status: 201 },
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to create student." },
      { status: 500 },
    );
  }
}
