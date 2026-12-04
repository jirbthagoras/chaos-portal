"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import { students } from "@/lib/db/schema";
import {
  createSession,
  defaultPasswordFor,
  destroySession,
  getCurrentUser,
} from "@/lib/auth";

export type AuthState = { error?: string; success?: string };

const loginSchema = z.object({
  nickname: z.string().trim().min(1, "Nama panggilan wajib diisi."),
  password: z.string().min(1, "Password wajib diisi."),
});

export async function loginAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = loginSchema.safeParse({
    nickname: formData.get("nickname"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Input tidak valid." };
  }

  const nickname = parsed.data.nickname.toUpperCase();
  const user = db.select().from(students).where(eq(students.nickname, nickname)).get();

  if (!user || !bcrypt.compareSync(parsed.data.password, user.passwordHash)) {
    return { error: "Nama panggilan atau password tidak cocok." };
  }

  await createSession(user.id);
  redirect(user.mustChangePassword ? "/ganti-password" : "/dashboard");
}

const changeSchema = z
  .object({
    currentPassword: z.string().min(1, "Password saat ini wajib diisi."),
    newPassword: z.string().min(8, "Password baru minimal 8 karakter."),
    confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Konfirmasi password tidak sama.",
    path: ["confirmPassword"],
  });

export async function changePasswordAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const parsed = changeSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Input tidak valid." };
  }

  if (!bcrypt.compareSync(parsed.data.currentPassword, user.passwordHash)) {
    return { error: "Password saat ini salah." };
  }

  if (parsed.data.newPassword.toUpperCase() === defaultPasswordFor(user).toUpperCase()) {
    return { error: "Password baru tidak boleh sama dengan password default." };
  }

  db.update(students)
    .set({
      passwordHash: bcrypt.hashSync(parsed.data.newPassword, 10),
      mustChangePassword: false,
      passwordChangedAt: new Date().toISOString(),
    })
    .where(eq(students.id, user.id))
    .run();

  redirect("/dashboard");
}

export async function demoLoginAction(formData: FormData) {
  if (process.env.DEMO_LOGIN === "false") {
    redirect("/login");
  }
  const role = String(formData.get("role") ?? "user");
  const allowed = ["ketua", "wakil", "sekretaris", "bendahara", "pj", "user"];
  if (!allowed.includes(role)) return;

  const user = db
    .select()
    .from(students)
    .where(eq(students.role, role))
    .orderBy(students.no)
    .get();
  if (!user) return;

  if (user.mustChangePassword) {
    db.update(students)
      .set({ mustChangePassword: false })
      .where(eq(students.id, user.id))
      .run();
  }

  await createSession(user.id);
  redirect("/dashboard");
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}
