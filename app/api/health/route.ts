import { sqlite } from "@/lib/db";

export async function GET() {
  try {
    sqlite.prepare("select 1").get();
    return Response.json({ ok: true, service: "ti-1c-class-portal" });
  } catch {
    return Response.json({ ok: false }, { status: 503 });
  }
}
