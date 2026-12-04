import { redirect } from "next/navigation";
import { getCourses, getStudents } from "@/lib/queries";
import { requireDashboardUser } from "@/lib/auth";
import { canManageMaster, roleLabel } from "@/lib/roles";
import { resetSeedAction } from "@/lib/actions/admin";
import { ResetPasswordButton, StudentEditForm } from "@/components/dashboard/admin-forms";
import { Badge, Button, Card, Icon, SectionHeading, StatCard } from "@/components/ui";

export default async function AdminPage() {
  const user = await requireDashboardUser();
  if (!canManageMaster(user)) redirect("/dashboard");

  const [students, courses] = await Promise.all([
    Promise.resolve(getStudents()),
    Promise.resolve(getCourses()),
  ]);
  const courseMap = new Map(courses.map((course) => [course.id, course.name]));
  const mustChange = students.filter((student) => student.mustChangePassword).length;

  return (
    <div className="flex flex-col gap-gutter-xl">
      <SectionHeading
        eyebrow="ADMIN // CONTROL PANEL"
        title="Manajemen Master"
        description="Kelola role, tier struktur, dan password seluruh anggota. Akses terbatas Ketua & Wakil."
        action={
          <form action={resetSeedAction}>
            <Button type="submit" size="sm" variant="coral">
              <Icon name="restart_alt" className="text-[16px]" /> Reset Seed
            </Button>
          </form>
        }
      />

      <section className="grid grid-cols-3 gap-gutter-md">
        <StatCard label="Mahasiswa" value={students.length} tone="cyan" />
        <StatCard label="Wajib Ganti Password" value={mustChange} tone="yellow" />
        <StatCard label="Mata Kuliah" value={courses.length} tone="lime" />
      </section>

      <Card className="p-0 overflow-x-auto">
        <table className="w-full border-collapse min-w-[860px]">
          <thead>
            <tr className="bg-ink text-surface-low">
              {["No", "Mahasiswa", "NIM", "Role", "Tier", "PJ Matkul", "Password", "Aksi"].map((head) => (
                <th
                  key={head}
                  className="text-left font-label text-label-sm uppercase px-3 py-2 border-r-2 border-ink last:border-r-0"
                >
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {students.map((student, index) => (
              <tr
                key={student.id}
                className={index % 2 === 0 ? "bg-surface-lowest" : "bg-surface-low"}
              >
                <td className="px-3 py-2 border-r-2 border-t-2 border-ink font-label text-label-sm tabular">
                  {student.no}
                </td>
                <td className="px-3 py-2 border-r-2 border-t-2 border-ink">
                  <span className="font-title text-title-sm text-ink">{student.nickname}</span>
                  <span className="block font-body text-body-sm text-muted">{student.fullName}</span>
                </td>
                <td className="px-3 py-2 border-r-2 border-t-2 border-ink font-label text-label-sm tabular">
                  {student.nim}
                </td>
                <td className="px-3 py-2 border-r-2 border-t-2 border-ink">
                  <Badge tone={student.role === "user" ? "neutral" : "cyan"}>{roleLabel(student.role)}</Badge>
                </td>
                <td className="px-3 py-2 border-r-2 border-t-2 border-ink font-body text-body-sm">
                  {student.structureTier || "—"}
                </td>
                <td className="px-3 py-2 border-r-2 border-t-2 border-ink font-body text-body-sm max-w-56">
                  {student.pjCourses.length > 0
                    ? student.pjCourses.map((id) => courseMap.get(id) ?? id).join(", ")
                    : "—"}
                </td>
                <td className="px-3 py-2 border-r-2 border-t-2 border-ink">
                  <div className="flex flex-col gap-1">
                    {student.mustChangePassword ? (
                      <Badge tone="yellow">Default</Badge>
                    ) : (
                      <Badge tone="lime">Aktif</Badge>
                    )}
                    <ResetPasswordButton id={student.id} nickname={student.nickname} />
                  </div>
                </td>
                <td className="px-3 py-2 border-t-2 border-ink">
                  <StudentEditForm
                    student={{
                      id: student.id,
                      role: student.role,
                      structureTier: student.structureTier,
                    }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card className="p-gutter-lg flex flex-col gap-2">
        <h2 className="font-headline text-title-lg text-ink">Catatan Operasional</h2>
        <p className="font-body text-body-sm text-muted">
          Reset Seed akan menghapus seluruh data dinamis (pengumuman, tugas, kas, materi) dan
          memuat ulang data demo. Password default mengikuti pola{" "}
          <span className="font-label text-label-sm text-ink">NICKNAME + 2 digit terakhir NIM</span>.
        </p>
      </Card>
    </div>
  );
}
