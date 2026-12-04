"use client";

import Link from "next/link";
import { useState } from "react";
import { logoutAction } from "@/lib/actions/auth";
import { Button, ButtonLink, Icon } from "@/components/ui";

const links = [
  { href: "#overview", label: "Overview" },
  { href: "#structure", label: "Structure" },
  { href: "#highlight", label: "Highlight" },
  { href: "#roster", label: "Roster" },
];

export function PublicNav({
  user,
}: {
  user: { nickname: string; role: string } | null;
}) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-surface-lowest border-b-2 border-ink">
      <div className="max-w-7xl mx-auto px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md">
        <Link href="/" className="flex items-center gap-gutter-sm">
          <span className="px-2.5 py-1 bg-ink text-acid-lime border-2 border-ink rounded-sm font-label text-label-lg uppercase tracking-wider">
            TI-1C
          </span>
          <span className="font-headline text-title-md text-ink tracking-tight">
            TRK // 2026
          </span>
        </Link>

        <nav aria-label="Navigasi Utama" className="hidden md:flex items-center gap-gutter-lg">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-label text-label-lg text-ink hover:text-primary transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-gutter-sm">
          {user ? (
            <>
              <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-cyber-cyan text-ink border-2 border-ink rounded-sm shadow-brutal-sm font-label text-label-md">
                <span className="inline-block w-2.5 h-2.5 bg-acid-lime border-2 border-ink rounded-full" />
                {user.nickname} [{user.role.toUpperCase()}]
              </span>
              <ButtonLink href="/dashboard" variant="primary" size="md">
                <Icon name="dashboard" />
                Dashboard
              </ButtonLink>
              <form action={logoutAction}>
                <Button type="submit" variant="outline" size="md">
                  <Icon name="logout" />
                  Keluar
                </Button>
              </form>
            </>
          ) : (
            <ButtonLink href="/login" variant="lime" size="md">
              <Icon name="login" />
              Masuk Portal
            </ButtonLink>
          )}
        </div>

        <button
          type="button"
          aria-label="Buka menu"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="md:hidden inline-flex items-center justify-center w-10 h-10 bg-surface-lowest border-2 border-ink rounded-sm shadow-brutal-sm"
        >
          <Icon name={open ? "close" : "menu"} />
        </button>
      </div>

      {open ? (
        <div className="md:hidden border-t-2 border-ink bg-surface-lowest px-gutter-lg py-gutter-md flex flex-col gap-gutter-sm">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="font-label text-label-lg text-ink uppercase py-2"
            >
              {link.label}
            </a>
          ))}
          {user ? (
            <>
              <ButtonLink href="/dashboard" variant="primary" size="md">
                Dashboard
              </ButtonLink>
              <form action={logoutAction}>
                <Button type="submit" variant="outline" size="md" className="w-full">
                  Keluar
                </Button>
              </form>
            </>
          ) : (
            <ButtonLink href="/login" variant="lime" size="md">
              Masuk Portal
            </ButtonLink>
          )}
        </div>
      ) : null}
    </header>
  );
}
