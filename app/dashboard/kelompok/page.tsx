import { requireDashboardUser } from "@/lib/auth";
import { canManageTeams } from "@/lib/roles";
import { getTeamBatchesWithDetails } from "@/lib/queries";
import { TeamTable } from "@/components/dashboard/team-table";
import { Badge, SectionHeading } from "@/components/ui";

export default async function KelompokPage() {
  const user = await requireDashboardUser();
  const batches = getTeamBatchesWithDetails();
  const canManage = canManageTeams(user);

  return (
    <div className="flex flex-col gap-gutter-xl">
      <SectionHeading
        eyebrow="TEAM MANAGEMENT // DAFTAR KELOMPOK"
        title="Manajemen Kelompok"
        description="Pembagian tim praktikum dan proyek kelas TI-1C secara adil, transparan, dan terpusat."
        action={<Badge tone="cyan">{batches.length} sesi</Badge>}
      />
      <TeamTable
        batches={batches}
        currentStudentId={user.id}
        currentNickname={user.nickname}
        canManage={canManage}
      />
    </div>
  );
}
