import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createSessionToken,
  sessionCookieOptions,
  SESSION_COOKIE,
  verifyPassword,
} from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";
import type { UserRecord } from "@/lib/types";

const loginSchema = z.object({
  username: z.string().trim().min(1),
  studentId: z.string().trim().min(1),
  password: z.string().min(1),
});

const GENERIC_ERROR = "Invalid username, student ID, or password.";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: GENERIC_ERROR }, { status: 401 });
    }

    const { username, studentId, password } = parsed.data;
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("username", username)
      .eq("student_id", studentId)
      .maybeSingle();

    if (error || !data) {
      return NextResponse.json({ error: GENERIC_ERROR }, { status: 401 });
    }

    const user = data as UserRecord;
    const valid = await verifyPassword(password, user.password_hash);

    if (!valid) {
      return NextResponse.json({ error: GENERIC_ERROR }, { status: 401 });
    }

    const sessionUser = {
      id: user.id,
      username: user.username,
      studentId: user.student_id,
      role: user.role,
    };

    const token = await createSessionToken(sessionUser);
    const response = NextResponse.json({
      user: sessionUser,
      redirectTo: user.role === "admin" ? "/admin" : "/student",
    });

    response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
    return response;
  } catch (err) {
    console.error("Login failed:", err);
    return NextResponse.json(
      { error: "Unable to sign in right now. Please try again." },
      { status: 500 },
    );
  }
}
