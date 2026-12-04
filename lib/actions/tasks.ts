"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { courses, tasks, userTaskProgress } from "@/lib/db/schema";
import { requireDashboardUser } from "@/lib/auth";
import { canManageCourse } from "@/lib/roles";

export type FormState = { error?: string; success?: string };

const taskSchema = z.object({
  title: z.string().trim().min(4, "Judul tugas minimal 4 karakter."),
  courseId: z.string().trim().min(1, "Mata kuliah wajib dipilih."),
  submittedAt: z.string().trim().min(1, "Tempat pengumpulan wajib diisi."),
  deadline: z.string().trim().min(1, "Deadline wajib diisi."),
  description: z.string().trim().min(8, "Deskripsi minimal 8 karakter."),
});

function revalidate() {
  revalidatePath("/dashboard/tugas");
  revalidatePath("/dashboard");
}

async function authorize(courseId: string) {
  const user = await requireDashboardUser();
  if (!canManageCourse(user, courseId)) {
    return { user, error: "Kamu tidak berhak mengelola tugas mata kuliah ini." as string };
  }
  return { user, error: null };
}

export async function createTaskAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = taskSchema.safeParse({
    title: formData.get("title"),
    courseId: formData.get("courseId"),
    submittedAt: formData.get("submittedAt"),
    deadline: formData.get("deadline"),
    description: formData.get("description"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Input tidak valid." };
  }
  const { user, error } = await authorize(parsed.data.courseId);
  if (error) return { error };

  const course = db.select().from(courses).where(eq(courses.id, parsed.data.courseId)).get();
  if (!course) return { error: "Mata kuliah tidak ditemukan." };

  db.insert(tasks)
    .values({
      id: randomUUID(),
      title: parsed.data.title,
      courseId: course.id,
      courseName: course.name,
      submittedAt: parsed.data.submittedAt,
      deadline: new Date(parsed.data.deadline).toISOString(),
      description: parsed.data.description,
      createdBy: user.nickname,
    })
    .run();
  revalidate();
  return { success: "Tugas ditambahkan." };
}

export async function updateTaskAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Tugas tidak ditemukan." };
  const parsed = taskSchema.safeParse({
    title: formData.get("title"),
    courseId: formData.get("courseId"),
    submittedAt: formData.get("submittedAt"),
    deadline: formData.get("deadline"),
    description: formData.get("description"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Input tidak valid." };
  }
  const { error } = await authorize(parsed.data.courseId);
  if (error) return { error };

  const course = db.select().from(courses).where(eq(courses.id, parsed.data.courseId)).get();
  db.update(tasks)
    .set({
      title: parsed.data.title,
      courseId: parsed.data.courseId,
      courseName: course?.name ?? "",
      submittedAt: parsed.data.submittedAt,
      deadline: new Date(parsed.data.deadline).toISOString(),
      description: parsed.data.description,
    })
    .where(eq(tasks.id, id))
    .run();
  revalidate();
  return { success: "Tugas diperbarui." };
}

export async function deleteTaskAction(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const task = db.select().from(tasks).where(eq(tasks.id, id)).get();
  if (!task) return;
  const { error } = await authorize(task.courseId ?? "");
  if (error) throw new Error(error);
  db.delete(tasks).where(eq(tasks.id, id)).run();
  revalidate();
}

export async function setProgressAction(formData: FormData) {
  const user = await requireDashboardUser();
  const taskId = String(formData.get("taskId") ?? "");
  const status = String(formData.get("status") ?? "belum");
  if (!taskId) return;
  if (!["belum", "on-progres", "sudah"].includes(status)) return;

  db.insert(userTaskProgress)
    .values({
      studentId: user.id,
      taskId,
      status,
      updatedAt: new Date().toISOString(),
    })
    .onConflictDoUpdate({
      target: [userTaskProgress.studentId, userTaskProgress.taskId],
      set: { status, updatedAt: new Date().toISOString() },
    })
    .run();
  revalidatePath("/dashboard/tugas");
  revalidatePath("/dashboard");
}
