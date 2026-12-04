"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { kasDates, kasExpenses, kasPayments } from "@/lib/db/schema";
import { requireDashboardUser } from "@/lib/auth";
import { canManageTreasury } from "@/lib/roles";

export type FormState = { error?: string; success?: string };

function revalidate() {
  revalidatePath("/dashboard/kas");
  revalidatePath("/dashboard");
}

export async function setPaymentAction(formData: FormData) {
  const user = await requireDashboardUser();
  if (!canManageTreasury(user)) throw new Error("Tidak berhak mengelola kas.");

  const studentId = String(formData.get("studentId") ?? "");
  const dateStr = String(formData.get("dateStr") ?? "");
  const method = String(formData.get("method") ?? "unpaid");
  if (!studentId || !dateStr) return;

  const isPaid = method === "cash" || method === "cashless";
  const values = {
    studentId,
    dateStr,
    amount: isPaid ? 5000 : 0,
    method: isPaid ? method : null,
    isPaid,
    updatedBy: user.nickname,
    updatedAt: new Date().toISOString(),
  };

  db.insert(kasPayments)
    .values(values)
    .onConflictDoUpdate({
      target: [kasPayments.studentId, kasPayments.dateStr],
      set: {
        amount: values.amount,
        method: values.method,
        isPaid: values.isPaid,
        updatedBy: values.updatedBy,
        updatedAt: values.updatedAt,
      },
    })
    .run();
  revalidate();
}

const expenseSchema = z.object({
  date: z.string().trim().min(1),
  description: z.string().trim().min(3, "Keterangan minimal 3 karakter."),
  amount: z.coerce.number().int().positive("Nominal harus lebih dari 0."),
  category: z.string().trim().min(1, "Kategori wajib diisi."),
});

export async function createExpenseAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireDashboardUser();
  if (!canManageTreasury(user)) return { error: "Kamu tidak berhak mencatat pengeluaran." };
  const parsed = expenseSchema.safeParse({
    date: formData.get("date"),
    description: formData.get("description"),
    amount: formData.get("amount"),
    category: formData.get("category") || "Operasional Kelas",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Input tidak valid." };
  }
  db.insert(kasExpenses)
    .values({
      date: parsed.data.date,
      description: parsed.data.description,
      amount: parsed.data.amount,
      category: parsed.data.category,
      recordedBy: user.nickname,
    })
    .run();
  revalidate();
  return { success: "Pengeluaran dicatat." };
}

export async function updateExpenseAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireDashboardUser();
  if (!canManageTreasury(user)) return { error: "Kamu tidak berhak mengubah pengeluaran." };
  const id = Number(formData.get("id"));
  if (!id) return { error: "Pengeluaran tidak ditemukan." };
  const parsed = expenseSchema.safeParse({
    date: formData.get("date"),
    description: formData.get("description"),
    amount: formData.get("amount"),
    category: formData.get("category"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Input tidak valid." };
  }
  db.update(kasExpenses)
    .set({
      date: parsed.data.date,
      description: parsed.data.description,
      amount: parsed.data.amount,
      category: parsed.data.category,
    })
    .where(eq(kasExpenses.id, id))
    .run();
  revalidate();
  return { success: "Pengeluaran diperbarui." };
}

export async function deleteExpenseAction(formData: FormData) {
  const user = await requireDashboardUser();
  if (!canManageTreasury(user)) throw new Error("Tidak berhak.");
  const id = Number(formData.get("id"));
  if (id) db.delete(kasExpenses).where(eq(kasExpenses.id, id)).run();
  revalidate();
}

export async function addKasDateAction(formData: FormData) {
  const user = await requireDashboardUser();
  if (!canManageTreasury(user)) throw new Error("Tidak berhak.");
  const dateStr = String(formData.get("dateStr") ?? "");
  if (!dateStr) return;
  const label = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
  }).format(new Date(dateStr));
  db.insert(kasDates)
    .values({ dateStr, label: label.charAt(0).toUpperCase() + label.slice(1) })
    .onConflictDoNothing()
    .run();
  revalidate();
}
