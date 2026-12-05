import Link from "next/link";
import {
  getAnnouncementsWithAuthors,
  getCourseSessions,
  getCourses,
  getProgressFor,
  getTasks,
  getTreasuryData,
} from "@/lib/queries";
import { requireDashboardUser } from "@/lib/auth";
import { roleLabel } from "@/lib/roles";
import { Badge, ButtonLink, Card, EmptyState, Icon, SectionHeading, StatCard, announcementTone } from "@/components/ui";
import { deadlineState, formatCompactRupiah, formatDate, shortDate } from "@/lib/utils";

const dayNames = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

export default async function DashboardOverviewPage() {
  const user = await requireDashboardUser();
  const [announcements, tasks, progress, sessions, treasury, courses] = await Promise.all([
    Promise.resolve(getAnnouncementsWithAuthors()),
    Promise.resolve(getTasks()),
    Promise.resolve(getProgressFor(user.id)),
    Promise.resolve(getCourseSessions()),
    Promise.resolve(getTreasuryData()),
    Promise.resolve(getCourses()),
  ]);

  const progressMap = new Map(progress.map((item) => [item.taskId, item.status]));
  const pending = tasks.filter((task) => progressMap.get(task.id) !== "sudah");
  const upcoming = pending.slice(0, 5);
  const pinned = announcements.filter((item) => item.isPinned);
  const latest = (pinned.length > 0 ? pinned : announcements).slice(0, 3);
  const todayIndex = new Date().getDay();
  const todaySessions = sessions.filter((session) => session.dayIndex === todayIndex);
  const courseName = (id: string | null) =>
    courses.find((course) => course.id === id)?.name ?? "Mata kuliah";

  return (
    <div className="flex flex-col gap-gutter-xl">
      <header className="bg-ink text-surface-low border-2 border-ink rounded-sm shadow-brutal-lg p-gutter-lg md:p-gutter-xl flex flex-wrap items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-2">
          <Badge tone="lime">{roleLabel(user.role)}</Badge>
          <h1 className="font-display text-headline-lg-mobile md:text-headline-lg text-surface-low">
            Halo, {user.nickname}
          </h1>
          <p className="font-body text-body-md text-surface-high max-w-2xl">
            Ringkasan kelas TI-1C hari {dayNames[todayIndex]}, {formatDate(new Date())}. Pantau
            tenggat, pengumuman, dan kas dalam satu layar.
          </p>
        </div>
        <div className="bg-acid-lime text-ink border-2 border-ink rounded-sm px-gutter-md py-gutter-sm">
          <p className="font-label text-label-sm uppercase">Tier Struktur</p>
          <p className="font-headline text-title-lg">{user.structureTier || "Anggota"}</p>
        </div>
      </header>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <StatCard label="Tugas Aktif" value={pending.length} tone="yellow" hint={`dari ${tasks.length} total tugas`} />
        <StatCard label="Saldo Kas" value={formatCompactRupiah(treasury.totalBalance)} tone="lime" hint={`${treasury.paidCount} pembayaran lunas`} />
        <StatCard label="Pengumuman" value={announcements.length} tone="cyan" hint={`${pinned.length} di-pin`} />
        <StatCard label="Jadwal Hari Ini" value={todaySessions.length} tone="coral" hint={dayNames[todayIndex]} />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
        <section className="flex flex-col gap-gutter-md">
          <SectionHeading
            eyebrow="DEADLINE RADAR"
            title="Tugas Terdekat"
            action={<ButtonLink href="/dashboard/tugas" variant="outline" size="sm">Semua Tugas</ButtonLink>}
          />
          {upcoming.length === 0 ? (
            <EmptyState title="Tidak ada tugas aktif" description="Semua tugas sudah ditandai selesai. Mantap!" />
          ) : (
            <div className="flex flex-col gap-gutter-sm">
              {upcoming.map((task) => {
                const state = deadlineState(task.deadline);
                return (
                  <Card key={task.id} className="p-gutter-md flex items-start justify-between gap-gutter-sm">
                    <div className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-muted uppercase">
                        {task.courseName || courseName(task.courseId)}
                      </span>
                      <span className="font-title text-title-md text-ink">{task.title}</span>
                      <span className="font-body text-body-sm text-muted">
                        {task.submittedAt} · {formatDate(task.deadline, true)}
                      </span>
                    </div>
                    <Badge tone={state.state === "overdue" ? "coral" : state.state === "soon" ? "yellow" : "lime"}>
                      {state.label}
                    </Badge>
                  </Card>
                );
              })}
            </div>
          )}
        </section>

        <section className="flex flex-col gap-gutter-md">
          <SectionHeading
            eyebrow="BROADCAST"
            title="Pengumuman Terbaru"
            action={<ButtonLink href="/dashboard/pengumuman" variant="outline" size="sm">Buka Forum</ButtonLink>}
          />
          {latest.length === 0 ? (
            <EmptyState title="Belum ada pengumuman" description="Pengurus kelas belum memposting apa pun." />
          ) : (
            <div className="flex flex-col gap-gutter-sm">
              {latest.map((item) => (
                <Link key={item.id} href="/dashboard/pengumuman" className="block">
                  <Card className="p-gutter-md flex flex-col gap-2 hover:-translate-y-0.5 transition-transform">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        {item.isPinned ? <Badge tone="dark">PINNED</Badge> : null}
                        <Badge tone={announcementTone(item.category)}>{item.category}</Badge>
                      </div>
                      <span className="font-label text-label-sm text-muted">{shortDate(item.createdAt)}</span>
                    </div>
                    <span className="font-title text-title-md text-ink">{item.title}</span>
                    <span className="font-body text-body-sm text-muted line-clamp-2">{item.content}</span>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="flex flex-col gap-gutter-md">
        <SectionHeading
          eyebrow="TODAY // SCHEDULE"
          title={`Jadwal ${dayNames[todayIndex]}`}
          action={<ButtonLink href="/dashboard/jadwal" variant="outline" size="sm">Jadwal Penuh</ButtonLink>}
        />
        {todaySessions.length === 0 ? (
          <EmptyState title="Tidak ada kelas hari ini" description="Waktunya fokus mengerjakan tugas atau beristirahat." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            {todaySessions.map((session) => (
              <Card key={session.id} className="p-gutter-md flex items-center gap-gutter-md">
                <div className="bg-electric-yellow border-2 border-ink rounded-sm px-gutter-sm py-2 text-center shrink-0">
                  <span className="block font-headline text-title-md text-ink tabular">{session.startTime}</span>
                  <span className="block font-label text-label-sm text-ink/70 tabular">{session.endTime}</span>
                </div>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="font-title text-title-md text-ink truncate">
                    {courseName(session.courseId)}
                  </span>
                  <span className="font-body text-body-sm text-muted">
                    {session.room} · {session.kind}
                  </span>
                </div>
                <Icon name="chevron_right" className="ml-auto text-muted" />
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
