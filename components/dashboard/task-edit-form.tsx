"use client";

import { useActionState } from "react";
import { updateTaskAction, type FormState } from "@/lib/actions/tasks";
import { Button, Field, Input, Select, Textarea } from "@/components/ui";

const initialState: FormState = {};

function toLocalInput(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;
}

export function TaskEditForm({
  task,
  courses,
}: {
  task: {
    id: string;
    title: string;
    courseId: string | null;
    submittedAt: string;
    deadline: string;
    description: string;
  };
  courses: { id: string; name: string }[];
}) {
  const [state, formAction, pending] = useActionState(updateTaskAction, initialState);

  return (
    <details className="border-t-2 border-ink pt-gutter-sm">
      <summary className="font-label text-label-sm uppercase text-primary cursor-pointer">
        Edit tugas
      </summary>
      <form action={formAction} className="flex flex-col gap-gutter-sm mt-gutter-sm">
        <input type="hidden" name="id" value={task.id} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm">
          <Field label="Judul Tugas" htmlFor={`task-title-${task.id}`}>
            <Input id={`task-title-${task.id}`} name="title" defaultValue={task.title} required />
          </Field>
          <Field label="Mata Kuliah" htmlFor={`task-course-${task.id}`}>
            <Select id={`task-course-${task.id}`} name="courseId" defaultValue={task.courseId ?? ""} required>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Tempat Pengumpulan" htmlFor={`task-submit-${task.id}`}>
            <Input id={`task-submit-${task.id}`} name="submittedAt" defaultValue={task.submittedAt} required />
          </Field>
          <Field label="Deadline" htmlFor={`task-deadline-${task.id}`}>
            <Input
              id={`task-deadline-${task.id}`}
              name="deadline"
              type="datetime-local"
              defaultValue={toLocalInput(task.deadline)}
              required
            />
          </Field>
        </div>
        <Field label="Deskripsi" htmlFor={`task-desc-${task.id}`}>
          <Textarea id={`task-desc-${task.id}`} name="description" defaultValue={task.description} required />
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
