import "server-only";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  activityLogs,
  announcementComments,
  announcements,
  courseSessions,
  courses,
  kasDates,
  kasExpenses,
  kasPayments,
  materials,
  students,
  tasks,
  userTaskProgress,
} from "@/lib/db/schema";

export function getStudents() {
  return db.select().from(students).orderBy(asc(students.no)).all();
}

export function getCourses() {
  return db.select().from(courses).orderBy(asc(courses.name)).all();
}

export function getCourseSessions() {
  return db
    .select()
    .from(courseSessions)
    .orderBy(asc(courseSessions.dayIndex), asc(courseSessions.startTime))
    .all();
}

export function getActivityLogs() {
  return db.select().from(activityLogs).orderBy(desc(activityLogs.createdAt)).all();
}

export function getAnnouncementsWithAuthors() {
  return db
    .select({
      id: announcements.id,
      title: announcements.title,
      content: announcements.content,
      category: announcements.category,
      isPinned: announcements.isPinned,
      createdAt: announcements.createdAt,
      authorId: announcements.authorId,
      authorNickname: students.nickname,
      authorRole: students.role,
      authorTitle: students.structureTitle,
    })
    .from(announcements)
    .leftJoin(students, eq(announcements.authorId, students.id))
    .orderBy(desc(announcements.isPinned), desc(announcements.createdAt))
    .all();
}

export function getCommentsWithAuthors() {
  return db
    .select({
      id: announcementComments.id,
      announcementId: announcementComments.announcementId,
      parentCommentId: announcementComments.parentCommentId,
      text: announcementComments.text,
      createdAt: announcementComments.createdAt,
      authorId: announcementComments.authorId,
      authorNickname: students.nickname,
    })
    .from(announcementComments)
    .leftJoin(students, eq(announcementComments.authorId, students.id))
    .orderBy(asc(announcementComments.createdAt))
    .all();
}

export function getTasks() {
  return db.select().from(tasks).orderBy(asc(tasks.deadline)).all();
}

export function getProgressFor(studentId: string) {
  return db
    .select()
    .from(userTaskProgress)
    .where(eq(userTaskProgress.studentId, studentId))
    .all();
}

export function getMaterialsWithUploaders() {
  return db
    .select({
      id: materials.id,
      courseId: materials.courseId,
      title: materials.title,
      uploadedBy: materials.uploadedBy,
      date: materials.date,
      driveLink: materials.driveLink,
      filePath: materials.filePath,
      fileName: materials.fileName,
      note: materials.note,
      createdAt: materials.createdAt,
    })
    .from(materials)
    .orderBy(desc(materials.createdAt))
    .all();
}

export function getTreasuryData() {
  const dates = db.select().from(kasDates).orderBy(asc(kasDates.dateStr)).all();
  const payments = db.select().from(kasPayments).all();
  const expenses = db.select().from(kasExpenses).orderBy(desc(kasExpenses.date)).all();

  const paid = payments.filter((p) => p.isPaid);
  const totalCash = paid
    .filter((p) => p.method === "cash")
    .reduce((sum, p) => sum + p.amount, 0);
  const totalCashless = paid
    .filter((p) => p.method === "cashless")
    .reduce((sum, p) => sum + p.amount, 0);
  const totalIncome = totalCash + totalCashless;
  const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);

  return {
    dates,
    payments,
    expenses,
    totalCash,
    totalCashless,
    totalIncome,
    totalExpense,
    totalBalance: totalIncome - totalExpense,
    paidCount: paid.length,
  };
}

export function getDashboardCounts() {
  const studentCount = db.select().from(students).all().length;
  const courseCount = db.select().from(courses).all().length;
  const pendingTasks = db.select().from(tasks).all().length;
  const pinned = db.select().from(announcements).where(eq(announcements.isPinned, true)).all().length;
  return { studentCount, courseCount, pendingTasks, pinned };
}
