import "server-only";
import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { sql } from "drizzle-orm";
import { db, sqlite } from "./index";
import { ensureSchema } from "./migrate";
import {
  activityLogs,
  announcements,
  courseSessions,
  courses,
  kasDates,
  kasExpenses,
  kasPayments,
  materials,
  students,
  tasks,
  teamBatches,
  teamGroups,
  teamMembers,
} from "./schema";
import {
  activitySeed,
  announcementSeed,
  courseSeed,
  expenseSeed,
  sessionSeed,
  studentSeed,
  taskSeed,
  teamBatchSeed,
} from "../seed-data";

function makePlaceholder(color: string, label: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000"><rect width="800" height="1000" fill="${color}"/><rect x="24" y="24" width="752" height="952" fill="none" stroke="#171C1E" stroke-width="8"/><text x="400" y="500" font-family="monospace" font-size="44" font-weight="700" fill="#171C1E" text-anchor="middle">${label}</text><text x="400" y="560" font-family="monospace" font-size="24" fill="#171C1E" text-anchor="middle">TI-1C // TRK 26</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function getMondaysOfCurrentMonth() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const result: { dateStr: string; label: string }[] = [];
  const cursor = new Date(year, month, 1);
  while (cursor.getMonth() === month) {
    if (cursor.getDay() === 1) {
      const dateStr = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}-${String(cursor.getDate()).padStart(2, "0")}`;
      const label = `Senin ${String(cursor.getDate()).padStart(2, "0")}/${String(cursor.getMonth() + 1).padStart(2, "0")}`;
      result.push({ dateStr, label });
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return result;
}

function studentId(nickname: string, map: Map<string, string>) {
  const id = map.get(nickname);
  if (!id) throw new Error(`Student not found: ${nickname}`);
  return id;
}

export async function seedDatabase({ force = false }: { force?: boolean } = {}) {
  ensureSchema();

  if (force) {
    sqlite.exec(`
      DELETE FROM team_members;
      DELETE FROM team_groups;
      DELETE FROM team_batches;
      DELETE FROM announcement_comments;
      DELETE FROM announcements;
      DELETE FROM user_task_progress;
      DELETE FROM kas_payments;
      DELETE FROM kas_expenses;
      DELETE FROM kas_dates;
      DELETE FROM materials;
      DELETE FROM tasks;
      DELETE FROM activity_logs;
      DELETE FROM course_sessions;
      DELETE FROM courses;
      DELETE FROM students;
    `);
  }

  const existing = db.select({ count: sql<number>`count(*)` }).from(students).get();
  if ((existing?.count ?? 0) > 0) {
    return { seeded: false };
  }

  const nowIso = new Date().toISOString();
  const nicknameToId = new Map<string, string>();
  const courseNameToId = new Map<string, string>();

  for (const course of courseSeed) {
    db.insert(courses)
      .values({
        id: course.id,
        name: course.name,
        code: course.code,
        lecturer: course.lecturer,
        description: course.description,
      })
      .run();
    courseNameToId.set(course.name.toLowerCase(), course.id);
    for (const alias of course.aliases) {
      courseNameToId.set(alias.toLowerCase(), course.id);
    }
  }

  for (const session of sessionSeed) {
    db.insert(courseSessions).values(session).run();
  }

  for (const student of studentSeed) {
    const id = randomUUID();
    nicknameToId.set(student.panggilan.toUpperCase(), id);
    const pjCourses = student.pj_mata_kuliah
      .map((name) => courseNameToId.get(name.toLowerCase()))
      .filter((value): value is string => Boolean(value));
    const defaultPassword =
      student.default_password ??
      `${student.panggilan}${student.nim.slice(-2)}`;

    db.insert(students)
      .values({
        id,
        no: student.no,
        fullName: student.nama_lengkap,
        nim: student.nim,
        gender: student.jenis_kelamin,
        nickname: student.panggilan,
        passwordHash: bcrypt.hashSync(defaultPassword, 10),
        mustChangePassword: true,
        structureTier: student.struktur_kelas.replace(/\s*\(.*\)\s*$/, "").trim(),
        structureTitle: student.struktur_kelas,
        role: student.role_rbac,
        pjCourses,
        createdAt: nowIso,
      })
      .run();
  }

  for (const item of announcementSeed) {
    db.insert(announcements)
      .values({
        id: randomUUID(),
        title: item.title,
        content: item.content,
        category: item.category,
        authorId: studentId(item.authorNickname, nicknameToId),
        isPinned: item.isPinned,
      })
      .run();
  }

  for (const item of taskSeed) {
    const taskId = randomUUID();
    db.insert(tasks)
      .values({
        id: taskId,
        title: item.title,
        courseId: item.courseId,
        courseName: courseSeed.find((c) => c.id === item.courseId)?.name ?? "",
        submittedAt: item.submittedAt,
        deadline: item.deadline,
        description: item.description,
        createdBy: "FAUZAN",
      })
      .run();
  }

  for (const item of activitySeed) {
    db.insert(activityLogs)
      .values({
        id: randomUUID(),
        imageUrl: makePlaceholder(item.color, item.title.toUpperCase()),
        caption: item.caption,
        title: item.title,
        displayDate: item.displayDate,
        uploadedBy: "FAUZAN",
      })
      .run();
  }

  const sampleMaterials = [
    {
      courseId: "432-241-107",
      title: "Modul 1 — ERD & Normalisasi",
      driveLink: "https://drive.google.com/",
      note: "Bacaan wajib sebelum praktikum pekan depan.",
      uploadedBy: "JABRIEL",
    },
    {
      courseId: "432-241-105",
      title: "Slide 01 — Pengantar Sistem Operasi",
      driveLink: "https://drive.google.com/",
      note: "Berisi ringkasan proses, thread, dan penjadwalan.",
      uploadedBy: "NADYA",
    },
  ];
  for (const material of sampleMaterials) {
    db.insert(materials)
      .values({
        id: randomUUID(),
        courseId: material.courseId,
        title: material.title,
        uploadedBy: material.uploadedBy,
        driveLink: material.driveLink,
        note: material.note,
      })
      .run();
  }

  const mondays = getMondaysOfCurrentMonth();
  for (const monday of mondays) {
    db.insert(kasDates).values(monday).run();
  }

  if (mondays.length > 0) {
    const firstDate = mondays[0].dateStr;
    for (const student of studentSeed) {
      if (student.no > 15) break;
      db.insert(kasPayments)
        .values({
          studentId: studentId(student.panggilan, nicknameToId),
          dateStr: firstDate,
          amount: 5000,
          method: student.no % 2 === 0 ? "cashless" : "cash",
          isPaid: true,
          updatedBy: "ALEXA",
        })
        .run();
    }
  }

  for (const item of expenseSeed) {
    db.insert(kasExpenses).values(item).run();
  }

  for (const batch of teamBatchSeed) {
    const batchId = randomUUID();
    db.insert(teamBatches)
      .values({
        id: batchId,
        title: batch.title,
        courseId: batch.courseId,
        description: batch.description,
        generationMode: batch.generationMode,
        createdBy: studentId(batch.authorNickname, nicknameToId),
      })
      .run();

    batch.groups.forEach((group, index) => {
      const groupId = randomUUID();
      db.insert(teamGroups)
        .values({
          id: groupId,
          batchId,
          groupNumber: index + 1,
          groupName: group.name,
          leaderStudentId: group.leaderNickname
            ? studentId(group.leaderNickname, nicknameToId)
            : null,
        })
        .run();

      for (const nickname of group.memberNicknames) {
        db.insert(teamMembers)
          .values({
            id: randomUUID(),
            batchId,
            groupId,
            studentId: studentId(nickname, nicknameToId),
          })
          .run();
      }
    });
  }

  return { seeded: true };
}

export function getStudentIdMap() {
  const rows = db.select({ id: students.id, nickname: students.nickname }).from(students).all();
  return new Map(rows.map((row) => [row.nickname.toUpperCase(), row.id]));
}
