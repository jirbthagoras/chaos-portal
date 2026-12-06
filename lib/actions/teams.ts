"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, sqlite } from "@/lib/db";
import { teamBatches, teamGroups, teamMembers } from "@/lib/db/schema";
import { requireDashboardUser } from "@/lib/auth";
import { canManageTeams } from "@/lib/roles";

export type FormState = { error?: string; success?: string };

const groupSchema = z.object({
  groupName: z.string().trim().min(1, "Nama kelompok wajib diisi.").max(80),
  leaderStudentId: z.string().nullable().optional(),
  memberIds: z.array(z.string()).min(1, "Setiap kelompok minimal 1 anggota."),
});

const batchSchema = z.object({
  title: z.string().trim().min(3, "Judul minimal 3 karakter.").max(120),
  courseId: z.string().nullable().optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  generationMode: z.enum(["random", "balanced_gender", "manual"]),
  groups: z.array(groupSchema).min(1, "Minimal satu kelompok."),
});

export type TeamBatchPayload = z.infer<typeof batchSchema>;

function revalidate() {
  revalidatePath("/dashboard/kelompok");
  revalidatePath("/dashboard");
}

function parsePayload(formData: FormData) {
  const raw = formData.get("payload");
  if (typeof raw !== "string" || raw.length === 0) {
    return { error: "Data kelompok tidak ditemukan." as string, data: null };
  }
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return { error: "Format data kelompok tidak valid." as string, data: null };
  }
  const parsed = batchSchema.safeParse(json);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Input tidak valid.", data: null };
  }
  const groups = parsed.data.groups;
  const seen = new Set<string>();
  for (const group of groups) {
    for (const studentId of group.memberIds) {
      if (seen.has(studentId)) {
        return { error: "Seorang mahasiswa tidak boleh masuk lebih dari satu kelompok.", data: null };
      }
      seen.add(studentId);
    }
    if (group.leaderStudentId && !group.memberIds.includes(group.leaderStudentId)) {
      return { error: "Ketua kelompok harus menjadi anggota kelompoknya.", data: null };
    }
  }
  return { error: null, data: parsed.data };
}

function insertGroups(batchId: string, groups: TeamBatchPayload["groups"]) {
  groups.forEach((group, index) => {
    const groupId = randomUUID();
    db.insert(teamGroups)
      .values({
        id: groupId,
        batchId,
        groupNumber: index + 1,
        groupName: group.groupName,
        leaderStudentId: group.leaderStudentId ?? null,
      })
      .run();
    for (const studentId of group.memberIds) {
      db.insert(teamMembers)
        .values({ id: randomUUID(), batchId, groupId, studentId })
        .run();
    }
  });
}

export async function createTeamBatchAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireDashboardUser();
  if (!canManageTeams(user)) {
    return { error: "Kamu tidak berhak membuat pembagian kelompok." };
  }

  const { error, data } = parsePayload(formData);
  if (!data) return { error: error ?? "Input tidak valid." };

  try {
    const run = sqlite.transaction(() => {
      const batchId = randomUUID();
      db.insert(teamBatches)
        .values({
          id: batchId,
          title: data.title,
          courseId: data.courseId || null,
          description: data.description || null,
          generationMode: data.generationMode,
          createdBy: user.id,
        })
        .run();
      insertGroups(batchId, data.groups);
    });
    run();
  } catch (cause) {
    console.error("createTeamBatchAction failed", cause);
    return { error: "Gagal menyimpan pembagian kelompok. Coba lagi." };
  }

  revalidate();
  return { success: "Pembagian kelompok disimpan." };
}

export async function updateTeamBatchAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireDashboardUser();
  if (!canManageTeams(user)) {
    return { error: "Kamu tidak berhak mengubah pembagian kelompok." };
  }

  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Pembagian kelompok tidak ditemukan." };

  const existing = db.select().from(teamBatches).where(eq(teamBatches.id, id)).get();
  if (!existing) return { error: "Pembagian kelompok tidak ditemukan." };

  const { error, data } = parsePayload(formData);
  if (!data) return { error: error ?? "Input tidak valid." };

  try {
    const run = sqlite.transaction(() => {
      db.update(teamBatches)
        .set({
          title: data.title,
          courseId: data.courseId || null,
          description: data.description || null,
          generationMode: data.generationMode,
          updatedAt: new Date().toISOString(),
        })
        .where(eq(teamBatches.id, id))
        .run();
      db.delete(teamGroups).where(eq(teamGroups.batchId, id)).run();
      insertGroups(id, data.groups);
    });
    run();
  } catch (cause) {
    console.error("updateTeamBatchAction failed", cause);
    return { error: "Gagal memperbarui pembagian kelompok. Coba lagi." };
  }

  revalidate();
  return { success: "Pembagian kelompok diperbarui." };
}

export async function deleteTeamBatchAction(formData: FormData): Promise<void> {
  const user = await requireDashboardUser();
  if (!canManageTeams(user)) return;

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  db.delete(teamBatches).where(eq(teamBatches.id, id)).run();
  revalidate();
}
