import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { ChangePasswordForm } from "@/components/auth/change-password-form";
import { Icon } from "@/components/ui";

export const metadata = { title: "Ganti Password — TI-1C Class Portal" };

export default async function ChangePasswordPage() {
  const user = await requireUser();

  return (
    <main className="min-h-screen flex flex-col">
      <div className="border-b-2 border-ink bg-surface-lowest">
        <div className="max-w-7xl mx-auto px-gutter-lg py-gutter-md flex items-center justify-between">
          <Link href="/" className="flex items-center gap-gutter-sm">
            <span className="px-2.5 py-1 bg-ink text-acid-lime border-2 border-ink rounded-sm font-label text-label-lg uppercase tracking-wider">
              TI-1C
            </span>
            <span className="font-headline text-title-md text-ink">TRK // 2026</span>
          </Link>
          <span className="font-label text-label-md uppercase text-muted">
            {user.nickname} [{user.role.toUpperCase()}]
          </span>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-gutter-lg">
        <div className="w-full max-w-lg flex flex-col gap-gutter-md">
          {user.mustChangePassword ? (
            <div className="bg-electric-yellow border-2 border-ink rounded-sm shadow-brutal p-gutter-md flex items-start gap-gutter-sm">
              <Icon name="warning" />
              <div>
                <p className="font-headline text-title-md text-ink">
                  Wajib ganti password
                </p>
                <p className="font-body text-body-sm text-ink">
                  Akunmu masih memakai password default. Demi keamanan, ganti
                  password terlebih dahulu sebelum mengakses menu lain.
                </p>
              </div>
            </div>
          ) : null}

          <div className="bg-surface-lowest border-2 border-ink rounded-sm shadow-brutal-lg p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between border-b-2 border-ink pb-gutter-sm">
              <div className="flex flex-col">
                <span className="font-label text-label-md uppercase text-primary">
                  KEAMANAN AKUN
                </span>
                <h1 className="font-headline text-headline-md text-ink">
                  Ganti Password
                </h1>
              </div>
              <span className="w-10 h-10 grid place-items-center bg-acid-lime border-2 border-ink rounded-sm shadow-brutal-sm">
                <Icon name="lock" />
              </span>
            </div>

            <ChangePasswordForm />

            {!user.mustChangePassword ? (
              <Link
                href="/dashboard"
                className="font-label text-label-md uppercase text-muted hover:text-ink"
              >
                ← Kembali ke dashboard
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </main>
  );
}
