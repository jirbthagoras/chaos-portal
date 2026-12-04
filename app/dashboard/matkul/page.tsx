import { getCourseSessions, getCourses, getMaterialsWithUploaders, getStudents } from "@/lib/queries";
import { requireDashboardUser } from "@/lib/auth";
import { canManageCourse } from "@/lib/roles";
import { deleteMaterialAction } from "@/lib/actions/materials";
import { MaterialComposer } from "@/components/dashboard/material-composer";
import { Badge, Button, Card, EmptyState, Icon, SectionHeading } from "@/components/ui";
import { formatDate } from "@/lib/utils";

export default async function CoursesPage() {
  const user = await requireDashboardUser();
  const [courses, sessions, materials, students] = await Promise.all([
    Promise.resolve(getCourses()),
    Promise.resolve(getCourseSessions()),
    Promise.resolve(getMaterialsWithUploaders()),
    Promise.resolve(getStudents()),
  ]);

  const manageable = courses.filter((course) => canManageCourse(user, course.id));
  const materialsByCourse = new Map<string, typeof materials>();
  for (const material of materials) {
    const list = materialsByCourse.get(material.courseId) ?? [];
    list.push(material);
    materialsByCourse.set(material.courseId, list);
  }

  return (
    <div className="flex flex-col gap-gutter-xl">
      <SectionHeading
        eyebrow="ACADEMIC // MATKUL"
        title="Mata Kuliah & Materi"
        description="Bank materi resmi per mata kuliah. PJ bertanggung jawab mengunggah berkas."
        action={<Badge tone="cyan">{courses.length} mata kuliah</Badge>}
      />

      {manageable.length > 0 ? (
        <MaterialComposer courses={manageable.map((course) => ({ id: course.id, name: course.name }))} />
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-start">
        {courses.map((course) => {
          const courseMaterials = materialsByCourse.get(course.id) ?? [];
          const pj = students.filter((student) => student.pjCourses.includes(course.id));
          const courseSessions = sessions.filter((session) => session.courseId === course.id);
          const canManage = canManageCourse(user, course.id);

          return (
            <Card key={course.id} className="p-gutter-lg flex flex-col gap-gutter-md">
              <header className="flex flex-col gap-2 border-b-2 border-ink pb-gutter-md">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="yellow">{course.code}</Badge>
                  <span className="font-label text-label-sm text-muted uppercase">
                    {courseSessions.length} sesi
                  </span>
                </div>
                <h2 className="font-headline text-title-lg text-ink">{course.name}</h2>
                <p className="font-body text-body-sm text-muted">{course.lecturer}</p>
                <p className="font-label text-label-sm text-primary uppercase">
                  PJ: {pj.length > 0 ? pj.map((student) => student.nickname).join(", ") : "Belum ditetapkan"}
                </p>
              </header>

              <div className="flex flex-col gap-gutter-sm">
                <span className="font-label text-label-md uppercase text-ink">
                  Materi ({courseMaterials.length})
                </span>
                {courseMaterials.length === 0 ? (
                  <p className="font-body text-body-sm text-muted">Belum ada materi yang diunggah.</p>
                ) : (
                  courseMaterials.map((material) => {
                    const href = material.filePath ?? material.driveLink;
                    return (
                      <div
                        key={material.id}
                        className="bg-surface-low border-2 border-ink rounded-sm p-gutter-sm flex items-start justify-between gap-gutter-sm"
                      >
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <span className="font-title text-title-sm text-ink">{material.title}</span>
                          <span className="font-label text-label-sm text-muted">
                            {material.uploadedBy} · {formatDate(material.date)}
                          </span>
                          {material.note ? (
                            <span className="font-body text-body-sm text-ink/80">{material.note}</span>
                          ) : null}
                        </div>
                        <div className="flex items-center gap-gutter-sm shrink-0">
                          {href ? (
                            <a
                              href={href}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-label text-label-sm uppercase text-primary"
                            >
                              <Icon name={material.filePath ? "download" : "open_in_new"} className="text-[16px]" />
                              {material.filePath ? "Unduh" : "Buka"}
                            </a>
                          ) : null}
                          {canManage ? (
                            <form action={deleteMaterialAction}>
                              <input type="hidden" name="id" value={material.id} />
                              <Button type="submit" size="sm" variant="coral">
                                <Icon name="delete" className="text-[16px]" />
                              </Button>
                            </form>
                          ) : null}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {courses.length === 0 ? (
        <EmptyState title="Belum ada mata kuliah" description="Data mata kuliah belum dimuat." />
      ) : null}
    </div>
  );
}
