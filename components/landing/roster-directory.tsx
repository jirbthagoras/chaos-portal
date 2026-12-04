"use client";

import { useMemo, useState } from "react";
import { Input } from "@/components/ui";
import type { StructureStudent } from "./structure-grid";

export function RosterDirectory({
  students,
  courseNames,
}: {
  students: StructureStudent[];
  courseNames: Record<string, string>;
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (student) =>
        student.fullName.toLowerCase().includes(q) ||
        student.nim.toLowerCase().includes(q) ||
        student.nickname.toLowerCase().includes(q),
    );
  }, [query, students]);

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <div className="w-full sm:w-80">
          <Input
            type="search"
            placeholder="Cari nama, NIM, atau panggilan..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Cari mahasiswa"
          />
        </div>
        <span className="px-3 py-2 bg-electric-yellow text-ink border-2 border-ink rounded-sm shadow-brutal-sm font-label text-label-md tabular">
          {filtered.length} / {students.length}
        </span>
      </div>

      <div className="w-full bg-surface-lowest border-2 border-ink rounded-sm shadow-brutal overflow-x-auto scrollbar-brutal">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <thead className="bg-ink text-surface-low border-b-2 border-ink">
            <tr>
              {["No", "Nama Lengkap", "Panggilan", "NIM", "Struktur Kelas", "PJ Mata Kuliah"].map(
                (label, index) => (
                  <th
                    key={label}
                    scope="col"
                    className={
                      index < 5
                        ? "px-4 py-3 border-r-2 border-outline-variant"
                        : "px-4 py-3"
                    }
                  >
                    <span className="font-label text-label-md uppercase">{label}</span>
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody className="divide-y-2 divide-ink">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center font-body text-body-md text-muted">
                  Tidak ada mahasiswa yang cocok dengan pencarian.
                </td>
              </tr>
            ) : (
              filtered.map((student) => (
                <tr key={student.id} className="hover:bg-surface-low">
                  <td className="px-4 py-3 border-r-2 border-ink tabular">
                    <span className="font-label text-label-md text-ink">
                      {String(student.no).padStart(2, "0")}
                    </span>
                  </td>
                  <td className="px-4 py-3 border-r-2 border-ink">
                    <span className="font-body text-body-md text-ink">{student.fullName}</span>
                  </td>
                  <td className="px-4 py-3 border-r-2 border-ink">
                    <span className="px-2 py-0.5 bg-surface-container border-2 border-ink rounded-sm font-label text-label-sm text-ink">
                      {student.nickname}
                    </span>
                  </td>
                  <td className="px-4 py-3 border-r-2 border-ink tabular">
                    <span className="font-label text-label-md text-ink">{student.nim}</span>
                  </td>
                  <td className="px-4 py-3 border-r-2 border-ink">
                    <span className="font-body text-body-sm text-ink">{student.structureTitle}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-body text-body-sm text-muted">
                      {student.pjCourses.length
                        ? student.pjCourses.map((id) => courseNames[id] ?? id).join(", ")
                        : "—"}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
