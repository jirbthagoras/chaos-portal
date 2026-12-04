"use client";

import { useActionState } from "react";
import { createTaskAction, type FormState } from "@/lib/actions/tasks";
import { Button, Card, Field, Icon, Input, Select, Textarea } from "@/components/ui";

const initialState: FormState = {};

export function TaskComposer({ courses }: { courses: { id: string; name: string }[] }) {
  const [state, formAction, pending] = useActionState(createTaskAction, initialState);

  return (
    <Card className="p-gutter-lg flex flex-col gap-gutter-md">
      <header className="flex items-center justify-between border-b-2 border-ink pb-gutter-sm">
        <h2 className="font-headline text-title-lg text-ink">Tambah Tugas</h2>
        <Icon name="assignment_add" />
      </header>
      <form action={formAction} className="flex flex-col gap-gutter-md">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <Field label="Judul Tugas" htmlFor="task-title">
            <Input id="task-title" name="title" placeholder="Judul tugas" required />
          </Field>
          <Field label="Mata Kuliah" htmlFor="task-course">
            <Select id="task-course" name="courseId" required defaultValue="">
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
          <Field label="Tempat Pengumpulan" htmlFor="task-submit">
            <Input id="task-submit" name="submittedAt" placeholder="Contoh: Google Classroom" required />
          </Field>
          <Field label="Deadline" htmlFor="task-deadline">
            <Input id="task-deadline" name="deadline" type="datetime-local" required />
          </Field>
        </div>
        <Field label="Deskripsi" htmlFor="task-description">
          <Textarea id="task-description" name="description" placeholder="Detail tugas..." required />
        </Field>
        {state.error ? (
          <p className="border-2 border-ink bg-coral-punch px-3 py-2 font-body text-body-sm text-ink">{state.error}</p>
        ) : null}
        {state.success ? (
          <p className="border-2 border-ink bg-acid-lime px-3 py-2 font-body text-body-sm text-ink">{state.success}</p>
        ) : null}
        <Button type="submit" variant="primary" disabled={pending}>
          <Icon name="add_task" /> {pending ? "Menyimpan..." : "Simpan Tugas"}
        </Button>
      </form>
    </Card>
  );
}
