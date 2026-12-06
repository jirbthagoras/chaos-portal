"use client";

import { useMemo, useState } from "react";
import type { TeamBatchView } from "@/lib/queries";
import { deleteTeamBatchAction } from "@/lib/actions/teams";
import { Badge, Button, ButtonLink, EmptyState, Icon } from "@/components/ui";
import { cn, formatDate } from "@/lib/utils";

function copyText(batch: TeamBatchView) {
  const header = `*${batch.title}*${batch.courseName ? ` (${batch.courseName})` : " (Umum)"}`;
  const body = batch.groups
    .map((group) => {
      const members = group.members
        .map((member, index) => {
          const leader = member.studentId === group.leaderStudentId ? " (Ketua)" : "";
          return `${index + 1}. ${member.fullName} — ${member.nim}${leader}`;
        })
        .join("\n");
      return `\n*${group.groupName}*\n${members}`;
    })
    .join("\n");
  return `${header}\n${body}`;
}

function toCsv(batch: TeamBatchView) {
  const escape = (value: string) => `"${value.replace(/"/g, '""')}"`;
  const rows: string[][] = [["Kelompok", "No", "Nama Lengkap", "NIM", "No. Absen", "Ketua"]];
  for (const group of batch.groups) {
    for (const member of group.members) {
      rows.push([
        group.groupName,
        String(member.no),
        member.fullName,
        member.nim,
        String(member.no),
        member.studentId === group.leaderStudentId ? "Ya" : "",
      ]);
    }
  }
  return "\uFEFF" + rows.map((row) => row.map(escape).join(",")).join("\r\n");
}

function slug(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function TeamTable({
  batches,
  currentStudentId,
  currentNickname,
  canManage,
}: {
  batches: TeamBatchView[];
  currentStudentId: string;
  currentNickname: string;
  canManage: boolean;
}) {
  const [activeId, setActiveId] = useState(batches[0]?.id ?? "");
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState("");

  const active = batches.find((batch) => batch.id === activeId) ?? batches[0];

  const visibleGroups = useMemo(() => {
    if (!active) return [];
    const q = query.trim().toLowerCase();
    if (!q) return active.groups;
    return active.groups.filter(
      (group) =>
        group.groupName.toLowerCase().includes(q) ||
        group.members.some(
          (member) =>
            member.fullName.toLowerCase().includes(q) ||
            member.nickname.toLowerCase().includes(q) ||
            member.nim.includes(q),
        ),
    );
  }, [active, query]);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2500);
  }

  async function handleCopy() {
    if (!active) return;
    try {
      await navigator.clipboard.writeText(copyText(active));
      showToast("Daftar kelompok disalin untuk WhatsApp!");
    } catch {
      showToast("Gagal menyalin. Coba lagi.");
    }
  }

  function handleExport() {
    if (!active) return;
    const blob = new Blob([toCsv(active)], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `kelompok-${slug(active.title) || "ti-1c"}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("File CSV kelompok siap diunduh!");
  }

  if (batches.length === 0) {
    return (
      <EmptyState
        title="Belum ada pembagian kelompok"
        description="Pengurus belum mempublikasikan pembagian kelompok. Cek lagi nanti."
        action={
          canManage ? (
            <ButtonLink href="/dashboard/kelompok/builder" variant="primary" size="md">
              <Icon name="shuffle" /> Buat Pembagian Kelompok
            </ButtonLink>
          ) : undefined
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          {batches.map((batch) => (
            <button
              key={batch.id}
              type="button"
              onClick={() => {
                setActiveId(batch.id);
                setQuery("");
              }}
              className={cn(
                "px-3 py-2 border-2 border-ink rounded-sm font-label text-label-md uppercase transition-colors",
                batch.id === active?.id
                  ? "bg-ink text-acid-lime"
                  : "bg-surface-lowest text-ink shadow-brutal-sm hover:bg-surface-low",
              )}
            >
              {batch.title}
            </button>
          ))}
        </div>
        <div className="relative">
          <Icon
            name="search"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-ink"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Cari nama atau NIM"
            placeholder="Cari nama atau NIM..."
            className="w-full sm:w-72 pl-10 pr-4 py-2 bg-surface-lowest text-ink border-2 border-ink rounded-sm shadow-brutal-sm font-body text-body-md placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-md">
          <Button type="button" variant="outline" size="md" onClick={handleCopy}>
            <Icon name="content_copy" /> Salin Teks (WA)
          </Button>
          <Button type="button" variant="yellow" size="md" onClick={handleExport}>
            <Icon name="download" /> Export CSV
          </Button>
          {canManage && active ? (
            <form
              action={deleteTeamBatchAction}
              onSubmit={(event) => {
                if (!window.confirm(`Hapus pembagian "${active.title}"? Tindakan ini permanen.`)) {
                  event.preventDefault();
                }
              }}
            >
              <input type="hidden" name="id" value={active.id} />
              <Button type="submit" variant="coral" size="md">
                <Icon name="delete" /> Hapus Sesi
              </Button>
            </form>
          ) : null}
        </div>
        {canManage ? (
          <ButtonLink href="/dashboard/kelompok/builder" variant="primary" size="md">
            <Icon name="shuffle" /> + Buat Pembagian Kelompok
          </ButtonLink>
        ) : null}
      </div>

      {active ? (
        <div className="bg-surface-low border-2 border-ink rounded-sm p-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <Badge tone="cyan">{active.courseName ?? "KEGIATAN UMUM"}</Badge>
            <Badge tone="neutral">
              MODE:{" "}
              {active.generationMode === "balanced_gender"
                ? "BALANCED GENDER"
                : active.generationMode === "random"
                  ? "RANDOM SHUFFLE"
                  : "MANUAL"}
            </Badge>
          </div>
          <span className="font-label text-label-sm text-muted uppercase">
            Dibuat oleh {active.creatorNickname ?? "Pengurus"} · {formatDate(active.createdAt)}
          </span>
        </div>
      ) : null}

      <div className="w-full bg-surface-lowest border-2 border-ink rounded-sm shadow-brutal overflow-x-auto">
        <table className="w-full border-collapse text-left min-w-[640px]">
          <thead className="bg-ink text-surface-lowest border-b-2 border-ink">
            <tr>
              <th scope="col" className="px-4 py-3 border-r-2 border-outline-variant">
                <span className="font-headline text-label-md uppercase">No / Kelompok</span>
              </th>
              <th scope="col" className="px-4 py-3 border-r-2 border-outline-variant">
                <span className="font-headline text-label-md uppercase">
                  Daftar Anggota (Nama · NIM · Absen)
                </span>
              </th>
              <th scope="col" className="px-4 py-3">
                <span className="font-headline text-label-md uppercase">Jumlah</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y-2 divide-ink">
            {visibleGroups.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-4 py-6 text-center font-body text-body-sm text-muted">
                  Tidak ada kelompok atau anggota yang cocok dengan pencarian.
                </td>
              </tr>
            ) : (
              visibleGroups.map((group) => {
                const isMine = group.members.some((member) => member.studentId === currentStudentId);
                return (
                  <tr
                    key={group.id}
                    className={isMine ? "bg-acid-lime" : "bg-surface-lowest"}
                  >
                    <td className="px-4 py-4 border-r-2 border-ink align-top">
                      <div className="flex flex-col gap-1">
                        <span className="font-label text-label-md text-ink tabular-nums">
                          #{String(group.groupNumber).padStart(2, "0")}
                        </span>
                        <span className="font-title text-title-md text-ink">{group.groupName}</span>
                        {isMine ? (
                          <Badge tone="dark" className="w-fit">
                            Tim Kamu
                          </Badge>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-4 border-r-2 border-ink">
                      <div className="flex flex-col gap-2">
                        {group.members.map((member) => (
                          <div
                            key={member.id}
                            className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-ink/20 last:border-b-0 last:pb-0"
                          >
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-label text-label-sm text-ink tabular-nums">
                                [{String(member.no).padStart(2, "0")}]
                              </span>
                              <span className="font-body text-body-md text-ink">
                                {member.fullName}
                              </span>
                              {member.studentId === group.leaderStudentId ? (
                                <Badge tone="yellow">Ketua Kelompok</Badge>
                              ) : null}
                            </div>
                            <span className="font-label text-label-sm text-ink tabular-nums">
                              {member.nim}
                            </span>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-4 align-top">
                      <Badge tone="neutral" className="tabular-nums">
                        {group.members.length} Org
                      </Badge>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <p className="font-label text-label-sm text-muted uppercase">
        Login sebagai {currentNickname}. Baris acid-lime menandai timmu.
      </p>

      {toast ? (
        <div
          className="fixed bottom-6 right-6 z-50 px-4 py-3 bg-acid-lime text-ink border-2 border-ink rounded-sm shadow-brutal font-label text-label-md uppercase"
          role="status"
        >
          {toast}
        </div>
      ) : null}
    </div>
  );
}
