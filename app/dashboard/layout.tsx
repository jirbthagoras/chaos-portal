import type { ReactNode } from "react";
import { requireDashboardUser } from "@/lib/auth";
import { DashboardNav } from "@/components/dashboard-nav";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await requireDashboardUser();

  return (
    <div className="min-h-screen md:flex bg-background">
      <DashboardNav
        user={{
          nickname: user.nickname,
          role: user.role,
          structureTier: user.structureTier,
          mustChangePassword: user.mustChangePassword,
        }}
      />
      <div className="flex-1 min-w-0">
        <main className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-lg md:py-gutter-xl">
          {children}
        </main>
      </div>
    </div>
  );
}
