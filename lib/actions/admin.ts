"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { students } from "@/lib/db/schema";
import { requireDashboardUser, defaultPasswordFor } from "@/lib/auth";
import { canManageMaster } from "@/lib/roles";
import { seedDatabase } from "@/lib/db/seed";

export type FormState = { error?: string; success?: string };

export async function resetPasswordAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireDashboardUser();
  if (!canManageMaster(user)) return { error: "Hanya Ketua/Wakil yang boleh reset password." };
  const id = String(formData.get("id") ?? "");
  const target = db.select().from(students).where(eq(students.id, id)).get();
  if (!target) return { error: "Mahasiswa tidak ditemukan." };

  db.update(students)
    .set({
      passwordHash: bcrypt.hashSync(defaultPasswordFor(target), 10),
      mustChangePassword: true,
      passwordChangedAt: null,
    })
    .where(eq(students.id, id))
    .run();

  revalidatePath("/dashboard/admin");
  return { success: `Password ${target.nickname} direset ke default.` };
}

export async function updateStudentAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireDashboardUser();
  if (!canManageMaster(user)) return { error: "Hanya Ketua/Wakil yang boleh mengubah data." };

  const id = String(formData.get("id") ?? "");
  const role = String(formData.get("role") ?? "");
  const structureTier = String(formData.get("structureTier") ?? "").trim();
  const allowed = ["ketua", "wakil", "sekretaris", "bendahara", "pj", "user"];
  if (!id) return { error: "Mahasiswa tidak ditemukan." };
  if (!allowed.includes(role)) return { error: "Role tidak valid." };

  db.update(students)
    .set({ role, structureTier: structureTier || undefined })
    .where(eq(students.id, id))
    .run();
  revalidatePath("/dashboard/admin");
  revalidatePath("/");
  return { success: "Data mahasiswa diperbarui." };
}

export async function resetSeedAction(): Promise<void> {
  const user = await requireDashboardUser();
  if (!canManageMaster(user)) throw new Error("Tidak berhak.");
  await seedDatabase({ force: true });
  revalidatePath("/");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/admin");
}
