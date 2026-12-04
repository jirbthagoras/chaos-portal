"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { activityLogs } from "@/lib/db/schema";
import { requireDashboardUser } from "@/lib/auth";
import { canManageActivity } from "@/lib/roles";
import { saveUpload } from "@/lib/uploads";

export type UploadState = { error?: string; success?: string };

export async function uploadActivityAction(
  _prev: UploadState,
  formData: FormData,
): Promise<UploadState> {
  const user = await requireDashboardUser();
  if (!canManageActivity(user)) {
    return { error: "Kamu tidak berhak mengunggah dokumentasi." };
  }

  const title = String(formData.get("title") ?? "").trim();
  const caption = String(formData.get("caption") ?? "").trim();
  const displayDate = String(formData.get("displayDate") ?? "").trim();
  const file = formData.get("image");

  if (!title || !caption || !displayDate) {
    return { error: "Judul, caption, dan tanggal wajib diisi." };
  }
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Pilih berkas gambar terlebih dahulu." };
  }

  try {
    const saved = await saveUpload(file);
    db.insert(activityLogs)
      .values({
        id: randomUUID(),
        imageUrl: saved.url,
        title,
        caption,
        displayDate,
        uploadedBy: user.nickname,
      })
      .run();
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Gagal mengunggah." };
  }

  revalidatePath("/");
  return { success: "Dokumentasi berhasil diunggah." };
}

export async function deleteActivityAction(formData: FormData) {
  const user = await requireDashboardUser();
  if (!canManageActivity(user)) {
    throw new Error("Tidak berhak menghapus dokumentasi.");
  }
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  db.delete(activityLogs).where(eq(activityLogs.id, id)).run();
  revalidatePath("/");
}
