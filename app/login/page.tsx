import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { LoginForm } from "@/components/auth/login-form";
import { Icon } from "@/components/ui";

export const metadata = { title: "Masuk — TI-1C Class Portal" };

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect(user.mustChangePassword ? "/ganti-password" : "/dashboard");

  // Demo login can be disabled via environment variable
  const demoLoginEnabled = process.env.DEMO_LOGIN !== "false";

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
          <Link
            href="/"
            className="inline-flex items-center gap-1 font-label text-label-md uppercase text-muted hover:text-ink"
          >
            <Icon name="arrow_back" className="text-[16px]" /> Kembali
          </Link>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-gutter-lg">
        <div className="w-full max-w-md">
          <div className="bg-surface-lowest border-2 border-ink rounded-sm shadow-brutal-lg p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between border-b-2 border-ink pb-gutter-sm">
              <div className="flex flex-col">
                <span className="font-label text-label-md uppercase text-primary">
                  AUTH // RBAC
                </span>
                <h1 className="font-headline text-headline-md text-ink">
                  Masuk Portal TI-1C
                </h1>
              </div>
              <span className="w-10 h-10 grid place-items-center bg-cyber-cyan border-2 border-ink rounded-sm shadow-brutal-sm">
                <Icon name="terminal" />
              </span>
            </div>

            <LoginForm showDemoLogin={demoLoginEnabled} />

            <div className="border-t-2 border-ink pt-gutter-sm">
              <p className="font-body text-body-sm text-muted">
                Gunakan nama panggilan resmi kelas. Jika masih memakai password
                default, kamu akan diarahkan untuk menggantinya sebelum masuk
                dashboard.
              </p>
            </div>
          </div>
          <p className="mt-gutter-md text-center font-label text-label-sm uppercase text-muted">
            25 mahasiswa · 9 mata kuliah · 9 tier arsitektur
          </p>
        </div>
      </div>
    </main>
  );
}
