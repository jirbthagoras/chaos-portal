"use client";

import { useActionState } from "react";
import { demoLoginAction, loginAction, type AuthState } from "@/lib/actions/auth";
import { Badge, Button, Field, Icon, Input } from "@/components/ui";

const initialState: AuthState = {};

const demoRoles = [
  { role: "ketua", label: "Ketua", tone: "lime" as const },
  { role: "wakil", label: "Wakil", tone: "cyan" as const },
  { role: "sekretaris", label: "Sekretaris", tone: "yellow" as const },
  { role: "bendahara", label: "Bendahara", tone: "coral" as const },
  { role: "pj", label: "PJ Matkul", tone: "neutral" as const },
  { role: "user", label: "Anggota", tone: "neutral" as const },
];

export function LoginForm({ showDemoLogin = true }: { showDemoLogin?: boolean }) {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <div className="flex flex-col gap-gutter-md">
      <form action={formAction} className="flex flex-col gap-gutter-md">
        <Field label="Nama Panggilan" htmlFor="nickname">
          <Input
            id="nickname"
            name="nickname"
            placeholder="Contoh: FAUZAN"
            autoComplete="username"
            required
          />
        </Field>
        <Field
          label="Password"
          htmlFor="password"
          hint="Password awal: PANGGILAN + 2 digit terakhir NIM (contoh: FAUZAN14)."
        >
          <Input
            id="password"
            name="password"
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
            required
          />
        </Field>

        {state.error ? (
          <p className="border-2 border-ink bg-coral-punch px-3 py-2 font-body text-body-sm text-ink">
            {state.error}
          </p>
        ) : null}

        <Button type="submit" variant="lime" size="lg" disabled={pending}>
          <Icon name="login" />
          {pending ? "Memverifikasi..." : "Verifikasi & Masuk"}
        </Button>
      </form>

      {showDemoLogin ? (
        <div className="border-t-2 border-dashed border-ink pt-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md uppercase text-ink">Quick Login Demo</span>
            <Badge tone="cyan">1 klik</Badge>
          </div>
          <p className="font-body text-body-sm text-muted">
            Masuk instan sebagai perwakilan tiap peran untuk pengujian.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {demoRoles.map((item) => (
              <form key={item.role} action={demoLoginAction}>
                <input type="hidden" name="role" value={item.role} />
                <Button type="submit" size="sm" variant={item.tone === "neutral" ? "outline" : item.tone} className="w-full">
                  {item.label}
                </Button>
              </form>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
