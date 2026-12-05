"use client";

import { useActionState } from "react";
import { updateAnnouncementAction, type FormState } from "@/lib/actions/announcements";
import { Button, Field, Input, Select, Textarea } from "@/components/ui";

const initialState: FormState = {};

export function AnnouncementEditForm({
  id,
  title,
  content,
  category,
  categories,
}: {
  id: string;
  title: string;
  content: string;
  category: string;
  categories: string[];
}) {
  const [state, formAction, pending] = useActionState(updateAnnouncementAction, initialState);

  return (
    <details className="border-t-2 border-ink pt-gutter-sm">
      <summary className="font-label text-label-sm uppercase text-primary cursor-pointer">
        Edit pengumuman
      </summary>
      <form action={formAction} className="flex flex-col gap-gutter-sm mt-gutter-sm">
        <input type="hidden" name="id" value={id} />
        <div className="grid grid-cols-1 md:grid-cols-[1fr_160px] gap-gutter-sm">
          <Field label="Judul" htmlFor={`edit-title-${id}`}>
            <Input id={`edit-title-${id}`} name="title" defaultValue={title} required />
          </Field>
          <Field label="Kategori" htmlFor={`edit-category-${id}`}>
            <Select id={`edit-category-${id}`} name="category" defaultValue={category}>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "AKADEMIK" ? "Akademik" : cat === "KAS" ? "Kas" : cat === "URGENT" ? "Urgent" : "Info"}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Isi" htmlFor={`edit-content-${id}`}>
          <Textarea id={`edit-content-${id}`} name="content" defaultValue={content} required />
        </Field>
        {state.error ? <p className="font-body text-body-sm text-error">{state.error}</p> : null}
        {state.success ? <p className="font-body text-body-sm text-success">{state.success}</p> : null}
        <Button type="submit" size="sm" variant="primary" disabled={pending}>
          {pending ? "Menyimpan..." : "Simpan Perubahan"}
        </Button>
      </form>
    </details>
  );
}
