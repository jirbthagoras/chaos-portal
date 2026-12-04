"use client";

import { useActionState } from "react";
import { changePasswordAction, type AuthState } from "@/lib/actions/auth";
import { Button, Field, Icon, Input } from "@/components/ui";

const initialState: AuthState = {};

export function ChangePasswordForm() {
  const [state, formAction, pending] = useActionState(changePasswordAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-gutter-md">
      <Field label="Password Saat Ini" htmlFor="currentPassword">
        <Input
          id="currentPassword"
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          required
        />
      </Field>
      <Field
        label="Password Baru"
        htmlFor="newPassword"
        hint="Minimal 8 karakter dan tidak boleh sama dengan password default."
      >
        <Input
          id="newPassword"
          name="newPassword"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
      </Field>
      <Field label="Konfirmasi Password Baru" htmlFor="confirmPassword">
        <Input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
      </Field>

      {state.error ? (
        <p className="border-2 border-ink bg-coral-punch px-3 py-2 font-body text-body-sm text-ink">
          {state.error}
        </p>
      ) : null}

      <Button type="submit" variant="lime" size="lg" disabled={pending}>
        <Icon name="lock" />
        {pending ? "Menyimpan..." : "Simpan Password Baru"}
      </Button>
    </form>
  );
}
