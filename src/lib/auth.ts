import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import type { SessionUser, UserRole } from "@/lib/types";

export const SESSION_COOKIE = "gradescratch_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

type TokenPayload = {
  sub: string;
  username: string;
  studentId: string;
  role: UserRole;
};

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "JWT_SECRET must be set to a string at least 32 characters long.",
    );
  }
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  passwordHash: string,
): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}

export async function createSessionToken(user: SessionUser): Promise<string> {
  return new SignJWT({
    username: user.username,
    studentId: user.studentId,
    role: user.role,
  } satisfies Omit<TokenPayload, "sub">)
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getJwtSecret());
}

export async function verifySessionToken(
  token: string,
): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    const sub = payload.sub;
    const username = payload.username;
    const studentId = payload.studentId;
    const role = payload.role;

    if (
      typeof sub !== "string" ||
      typeof username !== "string" ||
      typeof studentId !== "string" ||
      (role !== "student" && role !== "admin")
    ) {
      return null;
    }

    return {
      id: sub,
      username,
      studentId,
      role,
    };
  } catch {
    return null;
  }
}

export function sessionCookieOptions(maxAge = SESSION_TTL_SECONDS) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

export async function getSessionFromCookies(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getSessionFromRequest(
  request: NextRequest,
): Promise<SessionUser | null> {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function requireSession(
  role?: UserRole,
): Promise<SessionUser | null> {
  const session = await getSessionFromCookies();
  if (!session) return null;
  if (role && session.role !== role) return null;
  return session;
}
