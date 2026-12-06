import { redirect } from "next/navigation";
import { requireDashboardUser } from "@/lib/auth";
import { canManageTeams } from "@/lib/roles";
import { getCourses, getStudents } from "@/lib/queries";
import { generateGroups } from "@/lib/team-generator";
import { TeamBuilder } from "@/components/dashboard/team-builder";

export default async function TeamBuilderPage() {
  const user = await requireDashboardUser();
  if (!canManageTeams(user)) redirect("/dashboard/kelompok");

  const [students, courses] = await Promise.all([
    Promise.resolve(getStudents()),
    Promise.resolve(getCourses()),
  ]);

  const participantStudents = students.map((student) => ({
    id: student.id,
    no: student.no,
    fullName: student.fullName,
    nickname: student.nickname,
    nim: student.nim,
    gender: student.gender,
  }));

  const initialGroups = generateGroups(participantStudents, {
    mode: "count",
    groupCount: 5,
    balanceGender: true,
  });

  return (
    <TeamBuilder
      students={participantStudents}
      courses={courses.map((course) => ({ id: course.id, name: course.name }))}
      initialGroups={initialGroups}
    />
  );
}
