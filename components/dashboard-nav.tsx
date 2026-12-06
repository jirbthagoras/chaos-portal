"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logoutAction } from "@/lib/actions/auth";
import { Button, Icon } from "@/components/ui";
import { cn } from "@/lib/utils";

export type NavUser = {
  nickname: string;
  role: string;
  structureTier: string;
  mustChangePassword: boolean;
};

const baseLinks = [
  { href: "/dashboard", label: "Ringkasan", icon: "dashboard" },
  { href: "/dashboard/pengumuman", label: "Pengumuman", icon: "campaign" },
  { href: "/dashboard/tugas", label: "Tugas", icon: "task_alt" },
  { href: "/dashboard/matkul", label: "Mata Kuliah", icon: "menu_book" },
  { href: "/dashboard/kelompok", label: "Kelompok", icon: "groups" },
  { href: "/dashboard/kas", label: "Kas Kelas", icon: "payments" },
  { href: "/dashboard/jadwal", label: "Jadwal", icon: "calendar_month" },
];

export function DashboardNav({ user }: { user: NavUser }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const canAdmin = user.role === "ketua" || user.role === "wakil";
  const links = canAdmin
    ? [...baseLinks, { href: "/dashboard/admin", label: "Admin", icon: "admin_panel_settings" }]
    : baseLinks;

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === href : pathname.startsWith(href);

  const nav = (
    <nav className="flex flex-col gap-1">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          onClick={() => setOpen(false)}
          className={cn(
            "flex items-center gap-2 px-3 py-2 border-2 border-transparent rounded-sm font-label text-label-md uppercase transition-colors",
            isActive(link.href)
              ? "bg-ink text-acid-lime border-ink shadow-brutal-sm"
              : "text-ink hover:bg-surface-low hover:border-ink",
          )}
        >
          <Icon name={link.icon} className="text-[18px]" />
          {link.label}
        </Link>
      ))}
    </nav>
  );

  return (
    <>
      <header className="sticky top-0 z-40 bg-surface-lowest border-b-2 border-ink md:hidden">
        <div className="px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm">
          <Link href="/dashboard" className="flex items-center gap-gutter-sm">
            <span className="px-2 py-1 bg-ink text-acid-lime border-2 border-ink rounded-sm font-label text-label-md uppercase">
              TI-1C
            </span>
            <span className="font-headline text-title-md text-ink">Portal</span>
          </Link>
          <div className="flex items-center gap-gutter-sm">
            <span className="px-2 py-1 bg-cyber-cyan border-2 border-ink rounded-sm font-label text-label-sm uppercase">
              {user.nickname}
            </span>
            <button
              type="button"
              aria-label="Buka menu"
              aria-expanded={open}
              onClick={() => setOpen((value) => !value)}
              className="inline-flex items-center justify-center w-10 h-10 bg-surface-lowest border-2 border-ink rounded-sm shadow-brutal-sm"
            >
              <Icon name={open ? "close" : "menu"} />
            </button>
          </div>
        </div>
        {open ? (
          <div className="px-gutter-md py-gutter-md border-t-2 border-ink flex flex-col gap-gutter-sm">
            {nav}
            <Link
              href="/ganti-password"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 px-3 py-2 font-label text-label-md uppercase text-ink"
            >
              <Icon name="lock" className="text-[18px]" /> Ganti Password
            </Link>
            <form action={logoutAction}>
              <Button type="submit" variant="outline" size="md" className="w-full">
                <Icon name="logout" /> Keluar
              </Button>
            </form>
          </div>
        ) : null}
      </header>

      <aside className="hidden md:flex sticky top-0 h-screen w-64 shrink-0 flex-col justify-between bg-surface-lowest border-r-2 border-ink">
        <div>
          <Link
            href="/dashboard"
            className="block px-gutter-lg py-gutter-lg border-b-2 border-ink"
          >
            <span className="inline-block px-2.5 py-1 bg-ink text-acid-lime border-2 border-ink rounded-sm font-label text-label-lg uppercase tracking-wider">
              TI-1C
            </span>
            <span className="block mt-2 font-headline text-title-lg text-ink">
              Class Portal
            </span>
            <span className="block font-label text-label-sm text-muted uppercase">
              TRK // 2026
            </span>
          </Link>
          <div className="p-gutter-md">{nav}</div>
        </div>

        <div className="p-gutter-md border-t-2 border-ink flex flex-col gap-gutter-sm">
          <div className="bg-cyber-cyan border-2 border-ink rounded-sm p-gutter-sm">
            <p className="font-label text-label-md text-ink uppercase">{user.nickname}</p>
            <p className="font-label text-label-sm text-ink/70 uppercase">
              {user.role} · {user.structureTier}
            </p>
          </div>
          <Link
            href="/ganti-password"
            className="flex items-center gap-2 font-label text-label-sm uppercase text-muted hover:text-ink"
          >
            <Icon name="lock" className="text-[16px]" /> Ganti Password
          </Link>
          <form action={logoutAction}>
            <Button type="submit" variant="outline" size="sm" className="w-full">
              <Icon name="logout" /> Keluar
            </Button>
          </form>
        </div>
      </aside>
    </>
  );
}
