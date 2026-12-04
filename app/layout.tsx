import type { Metadata } from "next";
import { Archivo, Commissioner, Source_Code_Pro } from "next/font/google";
import { bootstrapDb } from "@/lib/db/bootstrap";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const commissioner = Commissioner({
  variable: "--font-commissioner",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const sourceCode = Source_Code_Pro({
  variable: "--font-source-code",
  subsets: ["latin"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: "TI-1C Class Portal — Teknologi Rekayasa Komputer 26",
  description:
    "Pusat kendali akademik, struktur organisasi 9-tier, dokumentasi aktivitas, dan transparansi kas kelas bagi 25 mahasiswa TI-1C.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  await bootstrapDb();
  return (
    <html
      lang="id"
      className={`${archivo.variable} ${commissioner.variable} ${sourceCode.variable} h-full antialiased`}
    >
      <head>
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
        />
      </head>
      <body className="min-h-full bg-background text-ink">{children}</body>
    </html>
  );
}
