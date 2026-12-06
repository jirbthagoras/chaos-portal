import "server-only";
import { sqlite } from "./index";

const statements = [
  `CREATE TABLE IF NOT EXISTS students (
    id TEXT PRIMARY KEY,
    no INTEGER NOT NULL,
    full_name TEXT NOT NULL,
    nim TEXT NOT NULL,
    gender TEXT NOT NULL,
    nickname TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    must_change_password INTEGER NOT NULL DEFAULT 1,
    password_changed_at TEXT,
    structure_tier TEXT NOT NULL,
    structure_title TEXT NOT NULL,
    role TEXT NOT NULL,
    pj_courses TEXT NOT NULL DEFAULT '[]',
    avatar_url TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS students_nim_idx ON students (nim)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS students_nickname_idx ON students (nickname)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS students_no_idx ON students (no)`,
  `CREATE TABLE IF NOT EXISTS courses (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    code TEXT NOT NULL,
    lecturer TEXT NOT NULL,
    description TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  )`,
  `CREATE TABLE IF NOT EXISTS course_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    day TEXT NOT NULL,
    day_index INTEGER NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    room TEXT NOT NULL,
    kind TEXT NOT NULL DEFAULT 'reguler'
  )`,
  `CREATE INDEX IF NOT EXISTS course_sessions_course_idx ON course_sessions (course_id)`,
  `CREATE TABLE IF NOT EXISTS materials (
    id TEXT PRIMARY KEY,
    course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    uploaded_by TEXT NOT NULL,
    date TEXT NOT NULL DEFAULT (date('now')),
    drive_link TEXT,
    file_path TEXT,
    file_name TEXT,
    note TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  )`,
  `CREATE INDEX IF NOT EXISTS materials_course_idx ON materials (course_id)`,
  `CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    course_id TEXT REFERENCES courses(id) ON DELETE SET NULL,
    course_name TEXT NOT NULL,
    submitted_at TEXT NOT NULL,
    deadline TEXT NOT NULL,
    description TEXT NOT NULL,
    created_by TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  )`,
  `CREATE INDEX IF NOT EXISTS tasks_course_idx ON tasks (course_id)`,
  `CREATE TABLE IF NOT EXISTS user_task_progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    task_id TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'belum',
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS progress_student_task_idx ON user_task_progress (student_id, task_id)`,
  `CREATE TABLE IF NOT EXISTS announcements (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'INFO',
    author_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    is_pinned INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  )`,
  `CREATE TABLE IF NOT EXISTS announcement_comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    announcement_id TEXT NOT NULL REFERENCES announcements(id) ON DELETE CASCADE,
    parent_comment_id INTEGER,
    author_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  )`,
  `CREATE INDEX IF NOT EXISTS comments_announcement_idx ON announcement_comments (announcement_id)`,
  `CREATE TABLE IF NOT EXISTS kas_dates (
    date_str TEXT PRIMARY KEY,
    label TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS kas_payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    date_str TEXT NOT NULL REFERENCES kas_dates(date_str) ON DELETE CASCADE,
    amount INTEGER NOT NULL DEFAULT 5000,
    method TEXT,
    is_paid INTEGER NOT NULL DEFAULT 1,
    updated_by TEXT,
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS payment_student_date_idx ON kas_payments (student_id, date_str)`,
  `CREATE TABLE IF NOT EXISTS kas_expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    description TEXT NOT NULL,
    amount INTEGER NOT NULL,
    category TEXT NOT NULL DEFAULT 'Operasional Kelas',
    recorded_by TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  )`,
  `CREATE TABLE IF NOT EXISTS activity_logs (
    id TEXT PRIMARY KEY,
    image_url TEXT NOT NULL,
    caption TEXT NOT NULL,
    title TEXT NOT NULL,
    display_date TEXT NOT NULL,
    uploaded_by TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  )`,
  `CREATE TABLE IF NOT EXISTS team_batches (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    course_id TEXT REFERENCES courses(id) ON DELETE SET NULL,
    description TEXT,
    generation_mode TEXT NOT NULL DEFAULT 'manual',
    created_by TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  )`,
  `CREATE INDEX IF NOT EXISTS team_batches_course_idx ON team_batches (course_id)`,
  `CREATE TABLE IF NOT EXISTS team_groups (
    id TEXT PRIMARY KEY,
    batch_id TEXT NOT NULL REFERENCES team_batches(id) ON DELETE CASCADE,
    group_number INTEGER NOT NULL,
    group_name TEXT NOT NULL,
    leader_student_id TEXT REFERENCES students(id) ON DELETE SET NULL
  )`,
  `CREATE INDEX IF NOT EXISTS team_groups_batch_idx ON team_groups (batch_id)`,
  `CREATE TABLE IF NOT EXISTS team_members (
    id TEXT PRIMARY KEY,
    batch_id TEXT NOT NULL REFERENCES team_batches(id) ON DELETE CASCADE,
    group_id TEXT NOT NULL REFERENCES team_groups(id) ON DELETE CASCADE,
    student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS team_members_batch_student_idx ON team_members (batch_id, student_id)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS team_members_group_student_idx ON team_members (group_id, student_id)`,
  `CREATE INDEX IF NOT EXISTS team_members_group_idx ON team_members (group_id)`,
];

let ensured = false;

export function ensureSchema() {
  if (ensured) return;
  const tx = sqlite.transaction(() => {
    for (const statement of statements) {
      sqlite.exec(statement);
    }
  });
  tx();
  ensured = true;
}
