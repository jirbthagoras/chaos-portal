"use client";

import { useActionState } from "react";
import { createAnnouncementAction, type FormState } from "@/lib/actions/announcements";
import { Button, Card, Field, Icon, Input, Select, Textarea } from "@/components/ui";

const initialState: FormState = {};

export function AnnouncementComposer({ userRole }: { userRole: string }) {
  const [state, formAction, pending] = useActionState(createAnnouncementAction, initialState);

  const categories = userRole === "ketua" || userRole === "wakil"
    ? ["INFO", "AKADEMIK", "KAS", "URGENT"]
    : userRole === "sekretaris"
      ? ["INFO", "URGENT"]
      : userRole === "bendahara"
        ? ["KAS"]
        : userRole === "pj"
          ? ["AKADEMIK"]
          : [];

  return (
    <Card className="p-gutter-lg flex flex-col gap-gutter-md">
      <header className="flex items-center justify-between border-b-2 border-ink pb-gutter-sm">
        <h2 className="font-headline text-title-lg text-ink">Buat Pengumuman</h2>
        <Icon name="campaign" />
      </header>
      <form action={formAction} className="flex flex-col gap-gutter-md">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_180px] gap-gutter-md">
          <Field label="Judul" htmlFor="announcement-title">
            <Input id="announcement-title" name="title" placeholder="Judul pengumuman" required />
          </Field>
          <Field label="Kategori" htmlFor="announcement-category">
            <Select id="announcement-category" name="category" defaultValue={categories[0] ?? "INFO"}>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "AKADEMIK" ? "Akademik" : cat === "KAS" ? "Kas" : cat === "URGENT" ? "Urgent" : "Info"}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Isi" htmlFor="announcement-content">
          <Textarea id="announcement-content" name="content" placeholder="Tulis isi pengumuman..." required />
        </Field>
        {state.error ? (
          <p className="border-2 border-ink bg-coral-punch px-3 py-2 font-body text-body-sm text-ink">{state.error}</p>
        ) : null}
        {state.success ? (
          <p className="border-2 border-ink bg-acid-lime px-3 py-2 font-body text-body-sm text-ink">{state.success}</p>
        ) : null}
        <Button type="submit" variant="primary" disabled={pending}>
          <Icon name="send" /> {pending ? "Mengirim..." : "Publikasikan"}
        </Button>
      </form>
    </Card>
  );
}
