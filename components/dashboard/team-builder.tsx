"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createTeamBatchAction, type FormState } from "@/lib/actions/teams";
import {
  generateGroups,
  type GeneratorStudent,
  type GeneratedGroup,
} from "@/lib/team-generator";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  Field,
  Icon,
  Input,
  Select,
  SectionHeading,
  Textarea,
} from "@/components/ui";
import { cn } from "@/lib/utils";

type CourseLite = { id: string; name: string };

type DraftGroup = {
  groupName: string;
  leaderStudentId: string | null;
  members: GeneratorStudent[];
};

const initialState: FormState = {};

function toDraft(groups: GeneratedGroup[]): DraftGroup[] {
  return groups.map((group) => ({
    groupName: group.groupName,
    leaderStudentId: group.leaderStudentId,
    members: group.members,
  }));
}

export function TeamBuilder({
  students,
  courses,
  initialGroups,
}: {
  students: GeneratorStudent[];
  courses: CourseLite[];
  initialGroups: GeneratedGroup[];
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(createTeamBatchAction, initialState);

  const [title, setTitle] = useState("Kelompok Proyek Akhir");
  const [courseId, setCourseId] = useState("");
  const [description, setDescription] = useState("");
  const [mode, setMode] = useState<"random" | "manual">("random");
  const [sizing, setSizing] = useState<"count" | "max">("count");
  const [groupCount, setGroupCount] = useState(5);
  const [maxPerGroup, setMaxPerGroup] = useState(5);
  const [balanceGender, setBalanceGender] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>(students.map((s) => s.id));
  const [groups, setGroups] = useState<DraftGroup[]>(() => toDraft(initialGroups));

  useEffect(() => {
    if (state.success) router.push("/dashboard/kelompok");
  }, [state.success, router]);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const includedStudents = useMemo(
    () => students.filter((student) => selectedSet.has(student.id)),
    [students, selectedSet],
  );
  const assignedIds = useMemo(
    () => new Set(groups.flatMap((group) => group.members.map((member) => member.id))),
    [groups],
  );
  const unassigned = includedStudents.filter((student) => !assignedIds.has(student.id));

  const assignedCount = groups.reduce((sum, group) => sum + group.members.length, 0);
  const canSave =
    title.trim().length >= 3 &&
    groups.length > 0 &&
    groups.every((group) => group.members.length > 0) &&
    unassigned.length === 0 &&
    assignedCount > 0;

  const payload = {
    title,
    courseId: courseId || null,
    description: description || null,
    generationMode:
      mode === "manual" ? "manual" : balanceGender ? "balanced_gender" : "random",
    groups: groups.map((group) => ({
      groupName: group.groupName,
      leaderStudentId: group.leaderStudentId,
      memberIds: group.members.map((member) => member.id),
    })),
  };

  function handleShuffle() {
    if (includedStudents.length === 0) return;
    setGroups(
      toDraft(
        generateGroups(includedStudents, {
          mode: sizing,
          groupCount,
          maxPerGroup,
          balanceGender,
        }),
      ),
    );
  }

  function handleManualInit() {
    const count = Math.max(1, Math.min(groupCount, includedStudents.length || groupCount));
    setGroups(
      Array.from({ length: count }, (_, index) => ({
        groupName: `Kelompok ${index + 1}`,
        leaderStudentId: null,
        members: [],
      })),
    );
  }

  function toggleParticipant(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((value) => value !== id) : [...prev, id],
    );
    setGroups((prev) =>
      prev.map((group) => ({
        ...group,
        members: group.members.filter((member) => member.id !== id),
        leaderStudentId: group.leaderStudentId === id ? null : group.leaderStudentId,
      })),
    );
  }

  function assignToGroup(studentId: string, targetIndex: number) {
    const student = students.find((item) => item.id === studentId);
    if (!student) return;
    setGroups((prev) =>
      prev.map((group, index) => {
        const isTarget = index === targetIndex;
        const remaining = group.members.filter((member) => member.id !== studentId);
        const members = isTarget ? [...remaining, student] : remaining;
        const leaderStudentId =
          !isTarget && group.leaderStudentId === studentId ? null : group.leaderStudentId;
        return { ...group, members, leaderStudentId };
      }),
    );
  }

  function removeMember(studentId: string) {
    setGroups((prev) =>
      prev.map((group) => ({
        ...group,
        members: group.members.filter((member) => member.id !== studentId),
        leaderStudentId: group.leaderStudentId === studentId ? null : group.leaderStudentId,
      })),
    );
  }

  function renameGroup(index: number, name: string) {
    setGroups((prev) => prev.map((group, i) => (i === index ? { ...group, groupName: name } : group)));
  }

  function setLeader(index: number, studentId: string) {
    setGroups((prev) =>
      prev.map((group, i) =>
        i === index ? { ...group, leaderStudentId: studentId || null } : group,
      ),
    );
  }

  function addGroup() {
    setGroups((prev) => [
      ...prev,
      { groupName: `Kelompok ${prev.length + 1}`, leaderStudentId: null, members: [] },
    ]);
  }

  function removeGroup(index: number) {
    setGroups((prev) => prev.filter((_, i) => i !== index));
  }

  return (
    <div className="flex flex-col gap-gutter-xl">
      <SectionHeading
        eyebrow="RBAC: SEKRETARIS / KETUA / WAKIL"
        title="Generator & Builder Kelompok"
        description="Susun kelompok secara acak (dengan penyeimbangan gender) atau manual, lalu simpan ke database kelas."
        action={
          <>
            <ButtonLink href="/dashboard/kelompok" variant="outline" size="md">
              <Icon name="arrow_back" /> Kembali
            </ButtonLink>
            <Button type="submit" form="team-builder-form" variant="primary" size="md" disabled={pending || !canSave}>
              <Icon name="save" /> {pending ? "Menyimpan..." : "Simpan Pembagian"}
            </Button>
          </>
        }
      />

      <form id="team-builder-form" action={formAction} className="flex flex-col gap-gutter-lg">
        <input type="hidden" name="payload" value={JSON.stringify(payload)} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          <Card className="lg:col-span-4 p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-ink border-b-2 border-ink pb-2">
              Konfigurasi Sesi
            </h2>

            <Field label="Judul Pembagian" htmlFor="batch-title">
              <Input
                id="batch-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Contoh: Kelompok Proyek Akhir Basis Data"
              />
            </Field>

            <Field label="Mata Kuliah" htmlFor="batch-course">
              <Select
                id="batch-course"
                value={courseId}
                onChange={(event) => setCourseId(event.target.value)}
              >
                <option value="">Umum / Non-Matkul</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.name}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Catatan (opsional)" htmlFor="batch-description">
              <Textarea
                id="batch-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Keterangan tambahan pembagian kelompok..."
              />
            </Field>

            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-ink uppercase">Metode</span>
              <div className="grid grid-cols-2 gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setMode("random")}
                  className={cn(
                    "py-2 border-2 border-ink rounded-sm font-label text-label-sm uppercase transition-colors",
                    mode === "random" ? "bg-ink text-acid-lime" : "bg-surface-lowest text-ink",
                  )}
                >
                  Acak Otomatis
                </button>
                <button
                  type="button"
                  onClick={() => setMode("manual")}
                  className={cn(
                    "py-2 border-2 border-ink rounded-sm font-label text-label-sm uppercase transition-colors",
                    mode === "manual" ? "bg-ink text-acid-lime" : "bg-surface-lowest text-ink",
                  )}
                >
                  Buat Manual
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-sm border-t-2 border-ink pt-gutter-sm">
              {mode === "random" ? (
                <div className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-ink uppercase">Dasar Pembagian</span>
                  <div className="grid grid-cols-2 gap-gutter-sm">
                    <button
                      type="button"
                      onClick={() => setSizing("count")}
                      className={cn(
                        "py-2 border-2 border-ink rounded-sm font-label text-label-sm uppercase",
                        sizing === "count" ? "bg-electric-yellow text-ink" : "bg-surface-lowest text-ink",
                      )}
                    >
                      Jumlah N
                    </button>
                    <button
                      type="button"
                      onClick={() => setSizing("max")}
                      className={cn(
                        "py-2 border-2 border-ink rounded-sm font-label text-label-sm uppercase",
                        sizing === "max" ? "bg-electric-yellow text-ink" : "bg-surface-lowest text-ink",
                      )}
                    >
                      Maks/kelompok
                    </button>
                  </div>
                </div>
              ) : null}

              <div className="flex items-center justify-between">
                <label htmlFor="group-count" className="font-label text-label-sm text-ink uppercase">
                  {mode === "random" && sizing === "max" ? "Maks Orang / Kelompok" : "Jumlah Kelompok (N)"}
                </label>
                <input
                  id="group-count"
                  type="number"
                  min={1}
                  max={25}
                  value={mode === "random" && sizing === "max" ? maxPerGroup : groupCount}
                  onChange={(event) => {
                    const value = Number(event.target.value) || 1;
                    if (mode === "random" && sizing === "max") setMaxPerGroup(value);
                    else setGroupCount(value);
                  }}
                  className="w-20 px-2 py-1 bg-surface-lowest border-2 border-ink rounded-sm font-label text-label-md text-ink tabular-nums focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={balanceGender}
                  onChange={(event) => setBalanceGender(event.target.checked)}
                  className="w-4 h-4 border-2 border-ink rounded-sm"
                />
                <span className="font-body text-body-sm text-ink">Seimbangkan Gender (L/P)</span>
              </label>

              <span className="font-label text-label-sm text-muted tabular-nums uppercase">
                Peserta: {selectedIds.length} / {students.length} Mahasiswa Terpilih
              </span>
            </div>

            {mode === "random" ? (
              <Button type="button" variant="yellow" size="lg" onClick={handleShuffle} className="w-full">
                <Icon name="shuffle" /> Acak Sekarang
              </Button>
            ) : (
              <div className="flex flex-col gap-gutter-sm">
                <Button type="button" variant="yellow" size="lg" onClick={handleManualInit} className="w-full">
                  <Icon name="grid_view" /> Buat Kelompok Kosong
                </Button>
                <Button type="button" variant="outline" size="md" onClick={addGroup} className="w-full">
                  <Icon name="add" /> Tambah Kelompok
                </Button>
              </div>
            )}

            <details className="border-t-2 border-ink pt-gutter-sm">
              <summary className="font-label text-label-sm text-primary uppercase cursor-pointer">
                Pilih Peserta ({selectedIds.length}/{students.length})
              </summary>
              <div className="mt-gutter-sm flex flex-col gap-1 max-h-64 overflow-y-auto pr-1">
                {students.map((student) => (
                  <label key={student.id} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedSet.has(student.id)}
                      onChange={() => toggleParticipant(student.id)}
                      className="w-4 h-4 border-2 border-ink rounded-sm"
                    />
                    <span className="font-body text-body-sm text-ink">
                      [{String(student.no).padStart(2, "0")}] {student.nickname}
                    </span>
                    <Badge tone={student.gender.toUpperCase() === "P" ? "coral" : "neutral"}>
                      {student.gender}
                    </Badge>
                  </label>
                ))}
              </div>
            </details>
          </Card>

          <section className="lg:col-span-8 flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-cyber-cyan border-2 border-ink rounded-sm p-gutter-md">
              <span className="font-title text-title-md text-ink">Pratinjau Draf Kelompok (Staging)</span>
              <span className="font-label text-label-sm text-ink uppercase">
                {assignedCount} anggota terbagi · {unassigned.length} belum terbagi
              </span>
            </div>

            {groups.length === 0 ? (
              <Card className="p-gutter-lg text-center">
                <p className="font-body text-body-md text-muted">
                  Belum ada kelompok. Klik &quot;Acak Sekarang&quot; atau &quot;Buat Kelompok Kosong&quot;.
                </p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                {groups.map((group, index) => (
                  <Card key={index} className="p-gutter-md flex flex-col gap-gutter-sm">
                    <div className="flex items-start gap-2 border-b-2 border-ink pb-2">
                      <span className="font-label text-label-md text-muted tabular-nums mt-2">
                        #{String(index + 1).padStart(2, "0")}
                      </span>
                      <Input
                        value={group.groupName}
                        onChange={(event) => renameGroup(index, event.target.value)}
                        className="flex-1"
                        aria-label={`Nama kelompok ${index + 1}`}
                      />
                      <Badge tone="lime" className="tabular-nums mt-2">
                        {group.members.length} Org
                      </Badge>
                      <button
                        type="button"
                        onClick={() => removeGroup(index)}
                        aria-label={`Hapus kelompok ${index + 1}`}
                        className="mt-1.5 text-error"
                      >
                        <Icon name="close" className="text-[18px]" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-label text-label-sm text-muted uppercase">Ketua</span>
                      <Select
                        value={group.leaderStudentId ?? ""}
                        onChange={(event) => setLeader(index, event.target.value)}
                        className="flex-1 py-1! text-label-sm!"
                        aria-label={`Ketua ${group.groupName}`}
                      >
                        <option value="">— Belum ditunjuk —</option>
                        {group.members.map((member) => (
                          <option key={member.id} value={member.id}>
                            {member.nickname}
                          </option>
                        ))}
                      </Select>
                    </div>

                    <div className="flex flex-col gap-2">
                      {group.members.length === 0 ? (
                        <p className="font-body text-body-sm text-muted">Belum ada anggota.</p>
                      ) : (
                        group.members.map((member) => (
                          <div key={member.id} className="flex items-center gap-2">
                            <Badge tone={member.gender.toUpperCase() === "P" ? "coral" : "neutral"}>
                              {member.gender}
                            </Badge>
                            <span className="font-body text-body-sm text-ink flex-1 truncate">
                              {member.fullName}
                            </span>
                            <Select
                              value={String(index)}
                              onChange={(event) => assignToGroup(member.id, Number(event.target.value))}
                              className="w-auto! py-1! text-label-sm!"
                              aria-label={`Pindahkan ${member.nickname}`}
                            >
                              {groups.map((_, targetIndex) => (
                                <option key={targetIndex} value={targetIndex}>
                                  Ke {targetIndex + 1}
                                </option>
                              ))}
                            </Select>
                            <button
                              type="button"
                              onClick={() => removeMember(member.id)}
                              aria-label={`Keluarkan ${member.nickname}`}
                              className="text-error"
                            >
                              <Icon name="person_remove" className="text-[18px]" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            )}

            {unassigned.length > 0 ? (
              <Card className="p-gutter-md flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between border-b-2 border-ink pb-2">
                  <span className="font-title text-title-md text-ink">Belum Terbagi</span>
                  <Badge tone="coral" className="tabular-nums">
                    {unassigned.length} Org
                  </Badge>
                </div>
                <div className="flex flex-col gap-2">
                  {unassigned.map((student) => (
                    <div key={student.id} className="flex items-center gap-2">
                      <Badge tone={student.gender.toUpperCase() === "P" ? "coral" : "neutral"}>
                        {student.gender}
                      </Badge>
                      <span className="font-body text-body-sm text-ink flex-1 truncate">
                        [{String(student.no).padStart(2, "0")}] {student.fullName}
                      </span>
                      <Select
                        value=""
                        onChange={(event) => {
                          if (event.target.value === "") return;
                          assignToGroup(student.id, Number(event.target.value));
                        }}
                        className="w-auto! py-1! text-label-sm!"
                        aria-label={`Masukkan ${student.nickname} ke kelompok`}
                      >
                        <option value="">Pilih kelompok...</option>
                        {groups.map((_, targetIndex) => (
                          <option key={targetIndex} value={targetIndex}>
                            {groups[targetIndex].groupName}
                          </option>
                        ))}
                      </Select>
                    </div>
                  ))}
                </div>
              </Card>
            ) : null}
          </section>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-gutter-md border-t-2 border-ink pt-gutter-md">
          <div className="flex flex-col gap-1">
            {unassigned.length > 0 ? (
              <span className="font-label text-label-sm text-error uppercase">
                Masih ada {unassigned.length} mahasiswa belum masuk kelompok.
              </span>
            ) : (
              <span className="font-label text-label-sm text-muted uppercase">
                Semua peserta sudah terbagi. Siap disimpan.
              </span>
            )}
            {state.error ? (
              <span className="font-body text-body-sm text-error">{state.error}</span>
            ) : null}
            {state.success ? (
              <span className="font-body text-body-sm text-success">{state.success}</span>
            ) : null}
          </div>
          <Button type="submit" variant="primary" size="lg" disabled={pending || !canSave}>
            <Icon name="save" /> {pending ? "Menyimpan..." : "Simpan Pembagian Kelompok"}
          </Button>
        </div>
      </form>
    </div>
  );
}
