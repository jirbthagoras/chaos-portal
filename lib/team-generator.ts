export type GeneratorStudent = {
  id: string;
  no: number;
  fullName: string;
  nickname: string;
  nim: string;
  gender: string;
};

export type GeneratedGroup = {
  groupNumber: number;
  groupName: string;
  leaderStudentId: string | null;
  members: GeneratorStudent[];
};

export type GenerateOptions = {
  mode: "count" | "max";
  groupCount?: number;
  maxPerGroup?: number;
  balanceGender?: boolean;
};

export function shuffle<T>(input: readonly T[]): T[] {
  const result = [...input];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function resolveGroupCount(total: number, options: GenerateOptions): number {
  if (total <= 0) return 0;
  if (options.mode === "max") {
    const max = Math.max(1, Math.floor(options.maxPerGroup ?? total));
    return Math.max(1, Math.ceil(total / max));
  }
  const count = Math.floor(options.groupCount ?? 1);
  return Math.min(total, Math.max(1, count));
}

function interleave<T>(first: readonly T[], second: readonly T[]): T[] {
  const result: T[] = [];
  let i = 0;
  let j = 0;
  while (i < first.length && j < second.length) {
    if ((i + 1) / first.length <= (j + 1) / second.length) {
      result.push(first[i++]);
    } else {
      result.push(second[j++]);
    }
  }
  while (i < first.length) result.push(first[i++]);
  while (j < second.length) result.push(second[j++]);
  return result;
}

function buildPool(students: readonly GeneratorStudent[], balanceGender: boolean): GeneratorStudent[] {
  if (!balanceGender) return shuffle(students);
  const females = shuffle(students.filter((student) => student.gender.toUpperCase() === "P"));
  const males = shuffle(students.filter((student) => student.gender.toUpperCase() !== "P"));
  return interleave(females, males);
}

export function generateGroups(
  students: readonly GeneratorStudent[],
  options: GenerateOptions,
): GeneratedGroup[] {
  const groupCount = resolveGroupCount(students.length, options);
  if (groupCount === 0) return [];

  const buckets: GeneratorStudent[][] = Array.from({ length: groupCount }, () => []);
  const pool = buildPool(students, options.balanceGender ?? false);

  for (const student of pool) {
    const gender = student.gender.toUpperCase();
    let best = 0;
    for (let index = 1; index < buckets.length; index++) {
      const bucket = buckets[index];
      const current = buckets[best];
      if (bucket.length < current.length) {
        best = index;
        continue;
      }
      if (bucket.length > current.length) continue;
      const bucketSameGender = bucket.filter((item) => item.gender.toUpperCase() === gender).length;
      const currentSameGender = current.filter((item) => item.gender.toUpperCase() === gender).length;
      if (bucketSameGender < currentSameGender) best = index;
    }
    buckets[best].push(student);
  }

  return buckets.map((members, index) => ({
    groupNumber: index + 1,
    groupName: `Kelompok ${index + 1}`,
    leaderStudentId: members[0]?.id ?? null,
    members,
  }));
}
