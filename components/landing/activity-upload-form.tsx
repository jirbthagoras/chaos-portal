"use client";

import { useActionState } from "react";
import { uploadActivityAction, type UploadState } from "@/lib/actions/activity";
import { Button, Field, Icon, Input, Textarea } from "@/components/ui";

const initialState: UploadState = {};

export function ActivityUploadForm() {
  const [state, formAction, pending] = useActionState(uploadActivityAction, initialState);

  return (
    <form
      action={formAction}
      className="bg-surface-lowest border-2 border-ink rounded-sm shadow-brutal p-gutter-lg flex flex-col gap-gutter-md"
    >
      <div className="flex items-center justify-between border-b-2 border-ink pb-2">
        <h3 className="font-title text-title-lg text-ink">Unggah Dokumentasi</h3>
        <Icon name="upload" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
        <Field label="Judul" htmlFor="activity-title">
          <Input id="activity-title" name="title" required placeholder="Judul aktivitas" />
        </Field>
        <Field label="Tanggal (dd/mm)" htmlFor="activity-date">
          <Input id="activity-date" name="displayDate" required placeholder="04/12" />
        </Field>
      </div>
      <Field label="Caption" htmlFor="activity-caption">
        <Textarea id="activity-caption" name="caption" required placeholder="Deskripsi singkat aktivitas..." />
      </Field>
      <Field label="Berkas Gambar" htmlFor="activity-image">
        <Input id="activity-image" name="image" type="file" accept="image/*" required />
      </Field>
      {state.error ? (
        <p className="border-2 border-ink bg-coral-punch px-3 py-2 font-body text-body-sm text-ink">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="border-2 border-ink bg-acid-lime px-3 py-2 font-body text-body-sm text-ink">
          {state.success}
        </p>
      ) : null}
      <Button type="submit" variant="lime" size="md" disabled={pending}>
        <Icon name="upload" /> {pending ? "Mengunggah..." : "Unggah Dokumentasi"}
      </Button>
    </form>
  );
}
