import { sql } from "drizzle-orm";
import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

const now = sql`(strftime('%Y-%m-%dT%H:%M:%fZ','now'))`;

export const students = sqliteTable(
  "students",
  {
    id: text("id").primaryKey(),
    no: integer("no").notNull(),
    fullName: text("full_name").notNull(),
    nim: text("nim").notNull(),
    gender: text("gender").notNull(),
    nickname: text("nickname").notNull(),
    passwordHash: text("password_hash").notNull(),
    mustChangePassword: integer("must_change_password", { mode: "boolean" })
      .notNull()
      .default(true),
    passwordChangedAt: text("password_changed_at"),
    structureTier: text("structure_tier").notNull(),
    structureTitle: text("structure_title").notNull(),
    role: text("role").notNull(),
    pjCourses: text("pj_courses", { mode: "json" })
      .$type<string[]>()
      .notNull()
      .default(sql`'[]'`),
    avatarUrl: text("avatar_url"),
    createdAt: text("created_at").notNull().default(now),
  },
  (t) => [
    uniqueIndex("students_nim_idx").on(t.nim),
    uniqueIndex("students_nickname_idx").on(t.nickname),
    uniqueIndex("students_no_idx").on(t.no),
  ],
);

export const courses = sqliteTable("courses", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  code: text("code").notNull(),
  lecturer: text("lecturer").notNull(),
  description: text("description"),
  createdAt: text("created_at").notNull().default(now),
});

export const courseSessions = sqliteTable(
  "course_sessions",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    courseId: text("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    day: text("day").notNull(),
    dayIndex: integer("day_index").notNull(),
    startTime: text("start_time").notNull(),
    endTime: text("end_time").notNull(),
    room: text("room").notNull(),
    kind: text("kind").notNull().default("reguler"),
  },
  (t) => [index("course_sessions_course_idx").on(t.courseId)],
);

export const materials = sqliteTable(
  "materials",
  {
    id: text("id").primaryKey(),
    courseId: text("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    uploadedBy: text("uploaded_by").notNull(),
    date: text("date").notNull().default(sql`(date('now'))`),
    driveLink: text("drive_link"),
    filePath: text("file_path"),
    fileName: text("file_name"),
    note: text("note"),
    createdAt: text("created_at").notNull().default(now),
  },
  (t) => [index("materials_course_idx").on(t.courseId)],
);

export const tasks = sqliteTable(
  "tasks",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    courseId: text("course_id").references(() => courses.id, {
      onDelete: "set null",
    }),
    courseName: text("course_name").notNull(),
    submittedAt: text("submitted_at").notNull(),
    deadline: text("deadline").notNull(),
    description: text("description").notNull(),
    createdBy: text("created_by").notNull(),
    createdAt: text("created_at").notNull().default(now),
  },
  (t) => [index("tasks_course_idx").on(t.courseId)],
);

export const userTaskProgress = sqliteTable(
  "user_task_progress",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    studentId: text("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    taskId: text("task_id")
      .notNull()
      .references(() => tasks.id, { onDelete: "cascade" }),
    status: text("status").notNull().default("belum"),
    updatedAt: text("updated_at").notNull().default(now),
  },
  (t) => [uniqueIndex("progress_student_task_idx").on(t.studentId, t.taskId)],
);

export const announcements = sqliteTable("announcements", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  category: text("category").notNull().default("INFO"),
  authorId: text("author_id")
    .notNull()
    .references(() => students.id, { onDelete: "cascade" }),
  isPinned: integer("is_pinned", { mode: "boolean" })
    .notNull()
    .default(false),
  createdAt: text("created_at").notNull().default(now),
});

export const announcementComments = sqliteTable(
  "announcement_comments",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    announcementId: text("announcement_id")
      .notNull()
      .references(() => announcements.id, { onDelete: "cascade" }),
    parentCommentId: integer("parent_comment_id"),
    authorId: text("author_id")
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    text: text("text").notNull(),
    createdAt: text("created_at").notNull().default(now),
  },
  (t) => [index("comments_announcement_idx").on(t.announcementId)],
);

export const kasDates = sqliteTable("kas_dates", {
  dateStr: text("date_str").primaryKey(),
  label: text("label").notNull(),
});

export const kasPayments = sqliteTable(
  "kas_payments",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    studentId: text("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    dateStr: text("date_str")
      .notNull()
      .references(() => kasDates.dateStr, { onDelete: "cascade" }),
    amount: integer("amount").notNull().default(5000),
    method: text("method"),
    isPaid: integer("is_paid", { mode: "boolean" }).notNull().default(true),
    updatedBy: text("updated_by"),
    updatedAt: text("updated_at").notNull().default(now),
  },
  (t) => [uniqueIndex("payment_student_date_idx").on(t.studentId, t.dateStr)],
);

export const kasExpenses = sqliteTable("kas_expenses", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  date: text("date").notNull(),
  description: text("description").notNull(),
  amount: integer("amount").notNull(),
  category: text("category").notNull().default("Operasional Kelas"),
  recordedBy: text("recorded_by").notNull(),
  createdAt: text("created_at").notNull().default(now),
});

export const activityLogs = sqliteTable("activity_logs", {
  id: text("id").primaryKey(),
  imageUrl: text("image_url").notNull(),
  caption: text("caption").notNull(),
  title: text("title").notNull(),
  displayDate: text("display_date").notNull(),
  uploadedBy: text("uploaded_by").notNull(),
  createdAt: text("created_at").notNull().default(now),
});

export const teamBatches = sqliteTable(
  "team_batches",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    courseId: text("course_id").references(() => courses.id, {
      onDelete: "set null",
    }),
    description: text("description"),
    generationMode: text("generation_mode").notNull().default("manual"),
    createdBy: text("created_by")
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    createdAt: text("created_at").notNull().default(now),
    updatedAt: text("updated_at").notNull().default(now),
  },
  (t) => [index("team_batches_course_idx").on(t.courseId)],
);

export const teamGroups = sqliteTable(
  "team_groups",
  {
    id: text("id").primaryKey(),
    batchId: text("batch_id")
      .notNull()
      .references(() => teamBatches.id, { onDelete: "cascade" }),
    groupNumber: integer("group_number").notNull(),
    groupName: text("group_name").notNull(),
    leaderStudentId: text("leader_student_id").references(() => students.id, {
      onDelete: "set null",
    }),
  },
  (t) => [index("team_groups_batch_idx").on(t.batchId)],
);

export const teamMembers = sqliteTable(
  "team_members",
  {
    id: text("id").primaryKey(),
    batchId: text("batch_id")
      .notNull()
      .references(() => teamBatches.id, { onDelete: "cascade" }),
    groupId: text("group_id")
      .notNull()
      .references(() => teamGroups.id, { onDelete: "cascade" }),
    studentId: text("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
  },
  (t) => [
    uniqueIndex("team_members_batch_student_idx").on(t.batchId, t.studentId),
    uniqueIndex("team_members_group_student_idx").on(t.groupId, t.studentId),
    index("team_members_group_idx").on(t.groupId),
  ],
);

export type Student = typeof students.$inferSelect;
export type Course = typeof courses.$inferSelect;
export type CourseSession = typeof courseSessions.$inferSelect;
export type Material = typeof materials.$inferSelect;
export type Task = typeof tasks.$inferSelect;
export type Announcement = typeof announcements.$inferSelect;
export type AnnouncementComment = typeof announcementComments.$inferSelect;
export type KasPayment = typeof kasPayments.$inferSelect;
export type KasExpense = typeof kasExpenses.$inferSelect;
export type ActivityLog = typeof activityLogs.$inferSelect;
export type TeamBatch = typeof teamBatches.$inferSelect;
export type TeamGroup = typeof teamGroups.$inferSelect;
export type TeamMember = typeof teamMembers.$inferSelect;
