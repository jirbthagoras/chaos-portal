import type { Student } from "@/lib/db/schema";

export type Role = "ketua" | "wakil" | "sekretaris" | "bendahara" | "pj" | "user";

export const ROLE_LABELS: Record<Role, string> = {
  ketua: "Ketua",
  wakil: "Wakil Ketua",
  sekretaris: "Sekretaris",
  bendahara: "Bendahara",
  pj: "PJ Matkul",
  user: "Anggota",
};

export function roleLabel(role: string) {
  return ROLE_LABELS[role as Role] ?? role;
}

const announcementRoles = new Set(["ketua", "wakil", "sekretaris", "bendahara", "pj"]);
const activityRoles = new Set(["ketua", "wakil", "sekretaris"]);
const academicAdminRoles = new Set(["ketua", "wakil", "sekretaris"]);
const treasuryRoles = new Set(["ketua", "wakil", "bendahara"]);
const masterRoles = new Set(["ketua", "wakil"]);
const teamRoles = new Set(["ketua", "wakil", "sekretaris"]);

export function canManageAnnouncements(user: Student) {
  return announcementRoles.has(user.role);
}

export function canEditAnnouncement(user: Student, authorId: string) {
  return user.id === authorId;
}

export function canDeleteAnnouncement(user: Student, authorId: string) {
  if (user.id === authorId) return true;
  return user.role === "ketua" || user.role === "wakil";
}

export function canPinAnnouncement(user: Student) {
  return user.role === "ketua" || user.role === "wakil";
}

export function getAnnouncementCategories(user: Student): string[] {
  if (user.role === "ketua" || user.role === "wakil") {
    return ["INFO", "AKADEMIK", "KAS", "URGENT"];
  }
  if (user.role === "sekretaris") {
    return ["INFO", "URGENT"];
  }
  if (user.role === "bendahara") {
    return ["KAS"];
  }
  if (user.role === "pj") {
    return ["AKADEMIK"];
  }
  return [];
}

export function canManageActivity(user: Student) {
  return activityRoles.has(user.role);
}

export function canManageAllAcademics(user: Student) {
  return academicAdminRoles.has(user.role);
}

export function canManageCourse(user: Student, courseId: string) {
  if (academicAdminRoles.has(user.role)) return true;
  if (user.role === "pj") return user.pjCourses.includes(courseId);
  return false;
}

export function canManageTreasury(user: Student) {
  return treasuryRoles.has(user.role);
}

export function canManageMaster(user: Student) {
  return masterRoles.has(user.role);
}

export function canManageTeams(user: Student) {
  return teamRoles.has(user.role);
}

export function canComment(user: Student | null): user is Student {
  return Boolean(user);
}
