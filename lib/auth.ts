import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { SignJWT, jwtVerify } from "jose";
import { db } from "@/lib/db";
import { students, type Student } from "@/lib/db/schema";

const COOKIE_NAME = "ti1c_session";
const MAX_AGE = 60 * 60 * 24 * 7;

function secretKey() {
  const secret =
    process.env.JWT_SECRET ?? "dev-only-insecure-secret-change-me-please";
  return new TextEncoder().encode(secret);
}

export async function createSession(studentId: string) {
  const token = await new SignJWT({ sub: studentId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey());

  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function getSessionStudentId(): Promise<string | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<Student | null> {
  const id = await getSessionStudentId();
  if (!id) return null;
  const user = db.select().from(students).where(eq(students.id, id)).get();
  return user ?? null;
}

export async function requireUser(): Promise<Student> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireDashboardUser(): Promise<Student> {
  const user = await requireUser();
  if (user.mustChangePassword) redirect("/ganti-password");
  return user;
}

export function defaultPasswordFor(user: Pick<Student, "nickname" | "nim">) {
  return `${user.nickname}${user.nim.slice(-2)}`;
}
