"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { announcementComments, announcements } from "@/lib/db/schema";
import { requireDashboardUser } from "@/lib/auth";
import {
  canDeleteAnnouncement,
  canEditAnnouncement,
  canManageAnnouncements,
  canPinAnnouncement,
  getAnnouncementCategories,
} from "@/lib/roles";

export type FormState = { error?: string; success?: string };

const announcementSchema = z.object({
  title: z.string().trim().min(4, "Judul minimal 4 karakter."),
  content: z.string().trim().min(8, "Isi pengumuman minimal 8 karakter."),
  category: z.string().trim().min(1, "Kategori wajib diisi."),
});

function revalidate() {
  revalidatePath("/dashboard/pengumuman");
  revalidatePath("/dashboard");
}

export async function createAnnouncementAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireDashboardUser();
  if (!canManageAnnouncements(user)) {
    return { error: "Kamu tidak berhak membuat pengumuman." };
  }

  const allowedCategories = getAnnouncementCategories(user);
  if (allowedCategories.length === 0) {
    return { error: "Tidak berhak membuat pengumuman." };
  }

  const category = String(formData.get("category") ?? "INFO");
  if (!allowedCategories.includes(category)) {
    return { error: `Kategori "${category}" tidak diizinkan untuk role ${user.role}.` };
  }

  const parsed = announcementSchema.safeParse({
    title: formData.get("title"),
    content: formData.get("content"),
    category: category,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Input tidak valid." };
  }

  db.insert(announcements)
    .values({
      id: randomUUID(),
      title: parsed.data.title,
      content: parsed.data.content,
      category: parsed.data.category.toUpperCase(),
      authorId: user.id,
      isPinned: false,
    })
    .run();
  revalidate();
  return { success: "Pengumuman dibuat." };
}

export async function updateAnnouncementAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireDashboardUser();
  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Pengumuman tidak ditemukan." };

  const existing = db.select().from(announcements).where(eq(announcements.id, id)).get();
  if (!existing) return { error: "Pengumuman tidak ditemukan." };
  if (!canEditAnnouncement(user, existing.authorId)) {
    return { error: "Kamu hanya bisa mengubah pengumuman milikmu sendiri." };
  }

  const parsed = announcementSchema.safeParse({
    title: formData.get("title"),
    content: formData.get("content"),
    category: formData.get("category"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Input tidak valid." };
  }

  const allowedCategories = getAnnouncementCategories(user);
  if (!allowedCategories.includes(parsed.data.category.toUpperCase())) {
    return { error: `Kategori "${parsed.data.category}" tidak diizinkan untuk role ${user.role}.` };
  }

  db.update(announcements)
    .set({
      title: parsed.data.title,
      content: parsed.data.content,
      category: parsed.data.category.toUpperCase(),
    })
    .where(eq(announcements.id, id))
    .run();
  revalidate();
  return { success: "Pengumuman diperbarui." };
}

export async function deleteAnnouncementAction(formData: FormData) {
  const user = await requireDashboardUser();
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const announcement = db.select().from(announcements).where(eq(announcements.id, id)).get();
  if (!announcement) return;

  if (!canDeleteAnnouncement(user, announcement.authorId)) return;

  db.delete(announcements).where(eq(announcements.id, id)).run();
  revalidate();
}

export async function togglePinAction(formData: FormData) {
  const user = await requireDashboardUser();
  if (!canPinAnnouncement(user)) return;

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const announcement = db.select().from(announcements).where(eq(announcements.id, id)).get();
  if (!announcement) return;

  db.update(announcements)
    .set({ isPinned: !announcement.isPinned })
    .where(eq(announcements.id, id))
    .run();
  revalidate();
}

export async function addCommentAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireDashboardUser();
  const announcementId = String(formData.get("announcementId") ?? "");
  const text = String(formData.get("text") ?? "").trim();
  const parentRaw = String(formData.get("parentCommentId") ?? "");
  const parentCommentId = parentRaw ? Number(parentRaw) : null;

  if (!announcementId) return { error: "Pengumuman tidak ditemukan." };
  if (text.length < 1) return { error: "Komentar tidak boleh kosong." };
  if (text.length > 2000) return { error: "Komentar terlalu panjang." };

  db.insert(announcementComments)
    .values({
      announcementId,
      parentCommentId,
      authorId: user.id,
      text,
    })
    .run();
  revalidate();
  return { success: "Komentar dikirim." };
}

export async function deleteCommentAction(formData: FormData) {
  const user = await requireDashboardUser();
  const id = Number(formData.get("id"));
  if (!id) return;
  const comment = db
    .select()
    .from(announcementComments)
    .where(eq(announcementComments.id, id))
    .get();
  if (!comment) return;
  if (comment.authorId !== user.id && !canManageAnnouncements(user)) {
    throw new Error("Tidak berhak menghapus komentar.");
  }
  db.delete(announcementComments)
    .where(and(eq(announcementComments.id, id)))
    .run();
  revalidate();
}
