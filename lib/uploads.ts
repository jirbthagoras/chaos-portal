import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export const uploadDir =
  process.env.UPLOAD_DIR ?? path.join(process.cwd(), "data", "uploads");

const MAX_BYTES = 15 * 1024 * 1024;

const allowedExtensions = new Set([
  ".pdf",
  ".doc",
  ".docx",
  ".ppt",
  ".pptx",
  ".xls",
  ".xlsx",
  ".txt",
  ".zip",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
]);

export function fileUrl(fileName: string) {
  return `/api/files/${encodeURIComponent(fileName)}`;
}

export async function saveUpload(file: File) {
  if (!file || file.size === 0) {
    throw new Error("File belum dipilih.");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("Ukuran file maksimal 15 MB.");
  }

  const original = file.name || "berkas";
  const ext = path.extname(original).toLowerCase();
  if (!allowedExtensions.has(ext)) {
    throw new Error("Tipe file tidak didukung.");
  }

  const safeBase = path
    .basename(original, ext)
    .replace(/[^a-zA-Z0-9-_]+/g, "-")
    .slice(0, 60);
  const fileName = `${randomUUID()}-${safeBase || "berkas"}${ext}`;

  await mkdir(uploadDir, { recursive: true });
  const bytes = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(uploadDir, fileName), bytes);

  return {
    fileName,
    url: fileUrl(fileName),
    originalName: original,
    size: file.size,
  };
}

export function resolveUploadPath(fileName: string) {
  const safe = path.basename(fileName);
  return path.join(/* turbopackIgnore: true */ uploadDir, safe);
}
