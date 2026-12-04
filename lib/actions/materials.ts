"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { materials } from "@/lib/db/schema";
import { requireDashboardUser } from "@/lib/auth";
import { canManageCourse } from "@/lib/roles";
import { saveUpload } from "@/lib/uploads";

export type FormState = { error?: string; success?: string };

function revalidate() {
  revalidatePath("/dashboard/matkul");
  revalidatePath("/dashboard");
}

export async function createMaterialAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireDashboardUser();
  const courseId = String(formData.get("courseId") ?? "");
  if (!courseId) return { error: "Mata kuliah tidak ditemukan." };
  if (!canManageCourse(user, courseId)) {
    return { error: "Kamu tidak berhak mengunggah materi mata kuliah ini." };
  }

  const title = String(formData.get("title") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim();
  const driveLink = String(formData.get("driveLink") ?? "").trim();
  const file = formData.get("file");

  if (title.length < 3) return { error: "Judul materi minimal 3 karakter." };

  let filePath: string | null = null;
  let fileName: string | null = null;
  if (file instanceof File && file.size > 0) {
    try {
      const saved = await saveUpload(file);
      filePath = `/api/files/${encodeURIComponent(saved.fileName)}`;
      fileName = saved.originalName;
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Gagal mengunggah file." };
    }
  } else if (!driveLink) {
    return { error: "Unggah file materi atau isi tautan eksternal." };
  }

  db.insert(materials)
    .values({
      id: randomUUID(),
      courseId,
      title,
      uploadedBy: user.nickname,
      driveLink: driveLink || null,
      filePath,
      fileName,
      note: note || null,
    })
    .run();
  revalidate();
  return { success: "Materi berhasil ditambahkan." };
}

export async function deleteMaterialAction(formData: FormData) {
  const user = await requireDashboardUser();
  const id = String(formData.get("id") ?? "");
  const material = db.select().from(materials).where(eq(materials.id, id)).get();
  if (!material) return;
  if (!canManageCourse(user, material.courseId)) {
    throw new Error("Tidak berhak menghapus materi ini.");
  }
  db.delete(materials).where(eq(materials.id, id)).run();
  revalidate();
}
