import { getCurrentUser } from "@/lib/auth";
import { canManageActivity } from "@/lib/roles";
import {
  getActivityLogs,
  getCourses,
  getStudents,
  getTreasuryData,
} from "@/lib/queries";
import { PublicNav } from "@/components/public-nav";
import { Reveal } from "@/components/reveal";
import { StructureGrid } from "@/components/landing/structure-grid";
import { RosterDirectory } from "@/components/landing/roster-directory";
import { ActivityCarousel } from "@/components/landing/activity-carousel";
import { ActivityUploadForm } from "@/components/landing/activity-upload-form";
import { Badge, ButtonLink, Card, Icon, SectionHeading } from "@/components/ui";
import { formatCompactRupiah } from "@/lib/utils";

export default async function HomePage() {
  const [user, students, courses, activity, treasury] = await Promise.all([
    getCurrentUser(),
    Promise.resolve(getStudents()),
    Promise.resolve(getCourses()),
    Promise.resolve(getActivityLogs()),
    Promise.resolve(getTreasuryData()),
  ]);

  const courseNames = Object.fromEntries(courses.map((course) => [course.id, course.name]));
  const structureStudents = students.map((student) => ({
    id: student.id,
    no: student.no,
    fullName: student.fullName,
    nickname: student.nickname,
    nim: student.nim,
    gender: student.gender,
    structureTier: student.structureTier,
    structureTitle: student.structureTitle,
    role: student.role,
    pjCourses: student.pjCourses,
  }));

  const ketua = students.find((student) => student.role === "ketua");
  const wakil = students.find((student) => student.role === "wakil");
  const activityItems = activity.map((item) => ({
    id: item.id,
    imageUrl: item.imageUrl,
    title: item.title,
    caption: item.caption,
    displayDate: item.displayDate,
  }));

  return (
    <div className="min-h-screen flex flex-col">
      <PublicNav user={user ? { nickname: user.nickname, role: user.role } : null} />

      <main className="flex-1 flex flex-col gap-section py-gutter-xl">
        <section id="hero" className="max-w-7xl w-full mx-auto px-gutter-lg">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
            <Reveal className="lg:col-span-7">
              <div className="h-full bg-surface-lowest border-2 border-ink rounded-sm shadow-brutal-lg p-gutter-lg md:p-gutter-xl flex flex-col justify-between gap-gutter-lg">
                <div className="flex flex-col gap-gutter-md">
                  <div>
                    <Badge tone="yellow">Teknologi Rekayasa Komputer 26</Badge>
                  </div>
                  <h1 className="font-display text-display-lg-mobile md:text-display-lg text-ink text-balance">
                    TI-1C CLASS PORTAL
                  </h1>
                  <p className="font-body text-body-lg text-ink max-w-prose text-pretty">
                    Pusat kendali akademik, struktur organisasi 9-tier, dokumentasi
                    aktivitas, dan transparansi kas kelas bagi 25 mahasiswa TI-1C.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-gutter-md">
                  <ButtonLink href="#structure" variant="primary" size="lg">
                    <Icon name="hub" /> Jelajahi Struktur
                  </ButtonLink>
                  <ButtonLink href="#roster" variant="outline" size="lg">
                    <Icon name="group" /> Direktori 25 Mahasiswa
                  </ButtonLink>
                </div>
              </div>
            </Reveal>

            <Reveal className="lg:col-span-5" delay={0.05}>
              <aside className="h-full bg-cyber-cyan border-2 border-ink rounded-sm shadow-brutal-lg p-gutter-lg md:p-gutter-xl flex flex-col justify-between gap-gutter-lg">
                <div className="flex items-center justify-between border-b-2 border-ink pb-gutter-sm">
                  <span className="font-label text-label-lg text-ink uppercase">
                    {"SYS.TELEMETRY // TI-1C"}
                  </span>
                  <Icon name="terminal" />
                </div>

                <div className="grid grid-cols-2 gap-gutter-md">
                  {[
                    { value: students.length, label: "Mahasiswa Aktif" },
                    { value: String(courses.length).padStart(2, "0"), label: "Mata Kuliah" },
                    { value: "09", label: "Tier Arsitektur" },
                    { value: formatCompactRupiah(5000), label: "Kas / Senin", tone: true },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className={`border-2 border-ink rounded-sm shadow-brutal-sm p-gutter-md flex flex-col gap-1 ${
                        item.tone ? "bg-acid-lime" : "bg-surface-lowest"
                      }`}
                    >
                      <span className="font-display text-headline-lg text-ink tabular">
                        {item.value}
                      </span>
                      <span className="font-label text-label-md text-ink/70 uppercase">
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="bg-ink text-surface-low border-2 border-ink rounded-sm p-gutter-md flex items-center justify-between gap-gutter-sm">
                  <span className="font-label text-label-md uppercase">
                     KETUA: {ketua?.nickname ?? "—"} · WAKIL: {wakil?.nickname ?? "—"}
                  </span>
                  <Icon name="verified" className="text-acid-lime" />
                </div>

                <div className="bg-surface-lowest border-2 border-ink rounded-sm p-gutter-md flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="font-label text-label-sm text-muted uppercase">
                      Saldo Kas Tercatat
                    </span>
                    <span className="font-display text-headline-md text-ink tabular">
                      {formatCompactRupiah(treasury.totalBalance)}
                    </span>
                  </div>
                  <ButtonLink href={user ? "/dashboard/kas" : "/login"} variant="dark" size="sm">
                    {user ? "Buka Kas" : "Masuk"}
                  </ButtonLink>
                </div>
              </aside>
            </Reveal>
          </div>
        </section>

        <section id="overview" className="max-w-7xl w-full mx-auto px-gutter-lg flex flex-col gap-gutter-lg">
          <SectionHeading
            eyebrow="01 // SYSTEM OVERVIEW"
            title="Filosofi & Pilar Kelas"
            action={<span className="font-label text-label-md text-muted">3 CORE PILLARS</span>}
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {[
              {
                badge: "PILAR 01",
                tone: "cyan" as const,
                title: "Logika Teknik",
                icon: "memory",
                text: "Pendekatan sistematis dalam algoritma, arsitektur komputer, sistem operasi, dan rekayasa perangkat lunak modern.",
              },
              {
                badge: "PILAR 02",
                tone: "lime" as const,
                title: "Solidaritas Kekeluargaan",
                icon: "diversity_3",
                text: "Kolaborasi 25 mahasiswa tanpa sekat, saling menopang melalui peran Penanggung Jawab (PJ) di setiap mata kuliah.",
              },
              {
                badge: "PILAR 03",
                tone: "yellow" as const,
                title: "Ekosistem Terintegrasi",
                icon: "hub",
                text: "Satu portal untuk pengumuman ber-pin, pelacak tugas personal, bank materi kuliah, hingga transparansi kas mingguan.",
              },
            ].map((pillar) => (
              <Reveal key={pillar.title}>
                <Card className="h-full p-gutter-lg flex flex-col justify-between gap-gutter-md">
                  <header className="flex items-start justify-between gap-gutter-sm">
                    <div className="flex flex-col gap-1">
                      <Badge tone={pillar.tone}>{pillar.badge}</Badge>
                      <h3 className="font-title text-title-lg text-ink">{pillar.title}</h3>
                    </div>
                    <Icon name={pillar.icon} />
                  </header>
                  <p className="font-body text-body-md text-ink text-pretty">{pillar.text}</p>
                </Card>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="structure" className="max-w-7xl w-full mx-auto px-gutter-lg flex flex-col gap-gutter-lg">
          <SectionHeading
            eyebrow="02 // SYSTEM ARCHITECTURE"
            title="Struktur Kelas 9 Tier"
            description="Klik kartu untuk membalik dan melihat detail NIM & PJ Mata Kuliah."
          />
          <StructureGrid students={structureStudents} courseNames={courseNames} />
        </section>

        <section id="highlight" className="max-w-7xl w-full mx-auto px-gutter-lg flex flex-col gap-gutter-lg">
          <SectionHeading eyebrow="03 // ACTIVITY LOGS" title="Highlight Dokumentasi" />
          <ActivityCarousel
            items={activityItems}
            canManage={Boolean(user && canManageActivity(user))}
          />
          {user && canManageActivity(user) ? <ActivityUploadForm /> : null}
        </section>

        <section id="roster" className="max-w-7xl w-full mx-auto px-gutter-lg flex flex-col gap-gutter-lg">
          <SectionHeading eyebrow="04 // STUDENT DIRECTORY" title="Direktori 25 Mahasiswa" />
          <RosterDirectory students={structureStudents} courseNames={courseNames} />
        </section>
      </main>

      <footer className="bg-ink text-surface-low border-t-2 border-ink py-gutter-xl">
        <div className="max-w-7xl mx-auto px-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-1">
            <span className="font-headline text-title-lg text-acid-lime">TI-1C CLASS PORTAL</span>
            <span className="font-label text-label-md text-surface-high">
              Teknologi Rekayasa Komputer 2026 // 25 Mahasiswa
            </span>
          </div>
          <span className="font-label text-label-md text-cyber-cyan">NEOBRUTALIST EDITION v1.0</span>
        </div>
      </footer>
    </div>
  );
}
