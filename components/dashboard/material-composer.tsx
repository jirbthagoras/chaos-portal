"use client";

import { useActionState } from "react";
import { createMaterialAction, type FormState } from "@/lib/actions/materials";
import { Button, Card, Field, Icon, Input, Select, Textarea } from "@/components/ui";

const initialState: FormState = {};

export function MaterialComposer({ courses }: { courses: { id: string; name: string }[] }) {
  const [state, formAction, pending] = useActionState(createMaterialAction, initialState);

  return (
    <Card className="p-gutter-lg flex flex-col gap-gutter-md">
      <header className="flex items-center justify-between border-b-2 border-ink pb-gutter-sm">
        <h2 className="font-headline text-title-lg text-ink">Unggah Materi</h2>
        <Icon name="upload_file" />
      </header>
      <form action={formAction} encType="multipart/form-data" className="flex flex-col gap-gutter-md">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <Field label="Mata Kuliah" htmlFor="material-course">
            <Select id="material-course" name="courseId" required defaultValue="">
              <option value="" disabled>
                Pilih mata kuliah
              </option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Judul Materi" htmlFor="material-title">
            <Input id="material-title" name="title" placeholder="Contoh: Slide Pertemuan 3" required />
          </Field>
        </div>
        <Field label="Catatan" htmlFor="material-note" hint="Opsional">
          <Textarea id="material-note" name="note" placeholder="Keterangan tambahan..." />
        </Field>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <Field label="Berkas" htmlFor="material-file" hint="PDF, dokumen, gambar, atau arsip (maks 15 MB)">
            <Input id="material-file" name="file" type="file" />
          </Field>
          <Field label="Atau Tautan" htmlFor="material-link" hint="Google Drive, OneDrive, dll.">
            <Input id="material-link" name="driveLink" type="url" placeholder="https://..." />
          </Field>
        </div>
        {state.error ? (
          <p className="border-2 border-ink bg-coral-punch px-3 py-2 font-body text-body-sm text-ink">{state.error}</p>
        ) : null}
        {state.success ? (
          <p className="border-2 border-ink bg-acid-lime px-3 py-2 font-body text-body-sm text-ink">{state.success}</p>
        ) : null}
        <Button type="submit" variant="primary" disabled={pending}>
          <Icon name="upload" /> {pending ? "Mengunggah..." : "Unggah Materi"}
        </Button>
      </form>
    </Card>
  );
}
