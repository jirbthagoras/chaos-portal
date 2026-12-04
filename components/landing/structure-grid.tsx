"use client";

import { useMemo, useState } from "react";
import { Badge, Icon } from "@/components/ui";
import { cn } from "@/lib/utils";

export type StructureStudent = {
  id: string;
  no: number;
  fullName: string;
  nickname: string;
  nim: string;
  gender: string;
  structureTier: string;
  structureTitle: string;
  role: string;
  pjCourses: string[];
};

const TIERS = [
  "Master Architect",
  "Scrum Master",
  "Resource Manager",
  "Tech Documentarian",
  "API Gateway",
  "Master Debugger",
  "System Booster",
  "Silent Optimizer",
  "Overclocker",
];

function tierTone(tier: string): "lime" | "cyan" | "yellow" | "coral" | "neutral" {
  if (tier === "Master Architect") return "lime";
  if (tier === "Scrum Master") return "cyan";
  if (tier === "Resource Manager") return "yellow";
  if (tier === "Tech Documentarian") return "coral";
  return "neutral";
}

export function StructureGrid({
  students,
  courseNames,
}: {
  students: StructureStudent[];
  courseNames: Record<string, string>;
}) {
  const [activeTier, setActiveTier] = useState("ALL");
  const [flipped, setFlipped] = useState<string | null>(null);

  const visible = useMemo(() => {
    if (activeTier !== "ALL") {
      return students.filter((student) => student.structureTier === activeTier);
    }
    return TIERS.map((tier) => students.find((student) => student.structureTier === tier)).filter(
      (student): student is StructureStudent => Boolean(student),
    );
  }, [activeTier, students]);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center gap-gutter-sm">
        {["ALL", ...TIERS].map((tier) => (
          <button
            key={tier}
            type="button"
            onClick={() => setActiveTier(tier)}
            className={cn(
              "px-3 py-1.5 border-2 border-ink rounded-sm font-label text-label-md uppercase transition-colors",
              activeTier === tier
                ? "bg-ink text-acid-lime"
                : "bg-surface-lowest text-ink shadow-brutal-sm hover:bg-surface-low",
            )}
          >
            {tier}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
        {visible.map((student) => {
          const isFlipped = flipped === student.id;
          return (
            <div
              key={student.id}
              className={cn("flip-card cursor-pointer min-h-[200px]", isFlipped && "is-flipped")}
              role="button"
              tabIndex={0}
              aria-label={`Balik kartu ${student.nickname}`}
              onClick={() => setFlipped(isFlipped ? null : student.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setFlipped(isFlipped ? null : student.id);
                }
              }}
            >
              <div className="flip-card-inner min-h-[200px]">
                <div className="flip-face min-h-[200px] bg-surface-lowest border-2 border-ink rounded-sm shadow-brutal p-gutter-lg flex flex-col justify-between gap-gutter-sm">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={tierTone(student.structureTier)}>
                      {student.structureTier}
                    </Badge>
                    <span className="font-label text-label-md text-muted tabular">
                      #{String(student.no).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <h3 className="font-title text-title-lg text-ink">{student.nickname}</h3>
                    <p className="font-body text-body-sm text-muted truncate">
                      {student.fullName}
                    </p>
                  </div>
                  <div className="flex items-center justify-between border-t-2 border-ink pt-2">
                    <span className="font-label text-label-sm text-primary uppercase">
                      ROLE: {student.role}
                    </span>
                    <Icon name="flip" className="text-[18px]" />
                  </div>
                </div>

                <div className="flip-face flip-back min-h-[200px] bg-ink text-surface-low p-gutter-lg flex flex-col justify-between gap-gutter-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-md text-acid-lime tabular">
                      {student.nim}
                    </span>
                    <span className="font-label text-label-sm text-cyber-cyan uppercase">
                      {student.gender === "P" ? "Mahasiswi" : "Mahasiswa"}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-surface-high uppercase">
                      PJ Mata Kuliah
                    </span>
                    <p className="font-body text-body-md">
                      {student.pjCourses.length
                        ? student.pjCourses
                            .map((id) => courseNames[id] ?? id)
                            .join(", ")
                        : "Anggota Inti Kelas"}
                    </p>
                  </div>
                  <span className="font-label text-label-sm text-electric-yellow uppercase">
                    Klik untuk kembali
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
