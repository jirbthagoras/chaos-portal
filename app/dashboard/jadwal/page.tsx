import { getCourseSessions, getCourses } from "@/lib/queries";
import { requireDashboardUser } from "@/lib/auth";
import { Badge, Card, EmptyState, Icon, SectionHeading } from "@/components/ui";

const days = [
  { index: 1, label: "Senin" },
  { index: 2, label: "Selasa" },
  { index: 3, label: "Rabu" },
  { index: 4, label: "Kamis" },
  { index: 5, label: "Jumat" },
  { index: 6, label: "Sabtu" },
];

export default async function SchedulePage() {
  await requireDashboardUser();
  const [sessions, courses] = await Promise.all([
    Promise.resolve(getCourseSessions()),
    Promise.resolve(getCourses()),
  ]);
  const todayIndex = new Date().getDay();
  const courseMap = new Map(courses.map((course) => [course.id, course]));

  return (
    <div className="flex flex-col gap-gutter-xl">
      <SectionHeading
        eyebrow="TIMETABLE // JADWAL"
        title="Jadwal Mingguan"
        description="Jadwal kuliah TI-1C semester berjalan, termasuk mata kuliah praktikum."
        action={<Badge tone="yellow">{sessions.length} sesi</Badge>}
      />

      {sessions.length === 0 ? (
        <EmptyState title="Jadwal belum tersedia" description="Data jadwal belum dimuat." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-lg items-start">
          {days.map((day) => {
            const daySessions = sessions.filter((session) => session.dayIndex === day.index);
            const isToday = day.index === todayIndex;
            return (
              <section key={day.index} className="flex flex-col gap-gutter-md">
                <header
                  className={`flex items-center justify-between border-2 border-ink rounded-sm px-gutter-md py-gutter-sm shadow-brutal-sm ${
                    isToday ? "bg-acid-lime" : "bg-surface-lowest"
                  }`}
                >
                  <h2 className="font-headline text-title-lg text-ink">{day.label}</h2>
                  {isToday ? (
                    <Badge tone="dark">Hari ini</Badge>
                  ) : (
                    <span className="font-label text-label-sm text-muted uppercase">
                      {daySessions.length} sesi
                    </span>
                  )}
                </header>

                {daySessions.length === 0 ? (
                  <p className="font-body text-body-sm text-muted px-1">Tidak ada kelas.</p>
                ) : (
                  <div className="flex flex-col gap-gutter-sm">
                    {daySessions.map((session) => {
                      const course = courseMap.get(session.courseId);
                      return (
                        <Card key={session.id} className="p-gutter-md flex flex-col gap-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-label text-label-md text-primary tabular">
                              {session.startTime}–{session.endTime}
                            </span>
                            <Badge tone={session.kind === "praktikum" ? "coral" : "cyan"}>
                              {session.kind}
                            </Badge>
                          </div>
                          <h3 className="font-title text-title-md text-ink">
                            {course?.name ?? "Mata kuliah"}
                          </h3>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-body text-body-sm text-muted">
                            <span className="inline-flex items-center gap-1">
                              <Icon name="location_on" className="text-[16px]" /> {session.room}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Icon name="person" className="text-[16px]" /> {course?.lecturer ?? "—"}
                            </span>
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
