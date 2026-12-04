"use client";

import { setPaymentAction } from "@/lib/actions/treasury";
import { cn } from "@/lib/utils";

export function PaymentCell({
  studentId,
  dateStr,
  method,
  canManage,
}: {
  studentId: string;
  dateStr: string;
  method: string | null;
  canManage: boolean;
}) {
  if (!canManage) {
    return (
      <span
        className={cn(
          "inline-flex items-center justify-center w-7 h-7 border-2 border-ink rounded-sm font-label text-label-sm",
          method === "cash"
            ? "bg-cyber-cyan text-ink"
            : method === "cashless"
              ? "bg-acid-lime text-ink"
              : "bg-surface-low text-muted",
        )}
        title={method ?? "Belum bayar"}
      >
        {method === "cash" ? "C" : method === "cashless" ? "T" : "–"}
      </span>
    );
  }

  return (
    <form action={setPaymentAction}>
      <input type="hidden" name="studentId" value={studentId} />
      <input type="hidden" name="dateStr" value={dateStr} />
      <select
        name="method"
        defaultValue={method ?? "unpaid"}
        onChange={(event) => event.currentTarget.form?.requestSubmit()}
        className={cn(
          "w-9 h-8 border-2 border-ink rounded-sm font-label text-label-sm text-center cursor-pointer",
          method === "cash"
            ? "bg-cyber-cyan text-ink"
            : method === "cashless"
              ? "bg-acid-lime text-ink"
              : "bg-surface-lowest text-muted",
        )}
        aria-label="Status pembayaran kas"
      >
        <option value="unpaid">–</option>
        <option value="cash">C</option>
        <option value="cashless">T</option>
      </select>
      <noscript>
        <button type="submit" className="font-label text-label-sm underline">
          Simpan
        </button>
      </noscript>
    </form>
  );
}
