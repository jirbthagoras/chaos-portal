"use client";

import { useActionState } from "react";
import {
  resetPasswordAction,
  updateStudentAction,
  type FormState,
} from "@/lib/actions/admin";
import { Button, Field, Icon, Input, Select } from "@/components/ui";

const initialState: FormState = {};

const roles = [
  { value: "ketua", label: "Ketua" },
  { value: "wakil", label: "Wakil Ketua" },
  { value: "sekretaris", label: "Sekretaris" },
  { value: "bendahara", label: "Bendahara" },
  { value: "pj", label: "PJ Matkul" },
  { value: "user", label: "Anggota" },
];

export function ResetPasswordButton({ id, nickname }: { id: string; nickname: string }) {
  const [state, formAction, pending] = useActionState(resetPasswordAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-1">
      <input type="hidden" name="id" value={id} />
      <Button type="submit" size="sm" variant="outline" disabled={pending}>
        <Icon name="lock_reset" className="text-[16px]" />
        {pending ? "..." : "Reset"}
      </Button>
      {state.success ? (
        <span className="font-label text-label-sm text-success">{nickname}: default</span>
      ) : null}
      {state.error ? <span className="font-label text-label-sm text-error">{state.error}</span> : null}
    </form>
  );
}

export function StudentEditForm({
  student,
}: {
  student: { id: string; role: string; structureTier: string };
}) {
  const [state, formAction, pending] = useActionState(updateStudentAction, initialState);

  return (
    <details>
      <summary className="font-label text-label-sm uppercase text-primary cursor-pointer">Edit</summary>
      <form action={formAction} className="flex flex-col gap-2 mt-2 min-w-48">
        <input type="hidden" name="id" value={student.id} />
        <Field label="Role" htmlFor={`role-${student.id}`}>
          <Select id={`role-${student.id}`} name="role" defaultValue={student.role}>
            {roles.map((role) => (
              <option key={role.value} value={role.value}>
                {role.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Tier" htmlFor={`tier-${student.id}`}>
          <Input id={`tier-${student.id}`} name="structureTier" defaultValue={student.structureTier} />
        </Field>
        {state.error ? <p className="font-body text-body-sm text-error">{state.error}</p> : null}
        {state.success ? <p className="font-body text-body-sm text-success">{state.success}</p> : null}
        <Button type="submit" size="sm" variant="primary" disabled={pending}>
          {pending ? "Menyimpan..." : "Simpan"}
        </Button>
      </form>
    </details>
  );
}
