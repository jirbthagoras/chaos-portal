"use client";

import { useActionState } from "react";
import {
  createExpenseAction,
  updateExpenseAction,
  type FormState,
} from "@/lib/actions/treasury";
import { Button, Card, Field, Icon, Input, Select } from "@/components/ui";

const initialState: FormState = {};
const categories = ["Operasional Kelas", "Akademik", "Sosial", "Lainnya"];

export function ExpenseComposer() {
  const [state, formAction, pending] = useActionState(createExpenseAction, initialState);

  return (
    <Card className="p-gutter-lg flex flex-col gap-gutter-md">
      <header className="flex items-center justify-between border-b-2 border-ink pb-gutter-sm">
        <h2 className="font-headline text-title-lg text-ink">Catat Pengeluaran</h2>
        <Icon name="receipt_long" />
      </header>
      <form action={formAction} className="flex flex-col gap-gutter-md">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <Field label="Tanggal" htmlFor="expense-date">
            <Input id="expense-date" name="date" type="date" required />
          </Field>
          <Field label="Kategori" htmlFor="expense-category">
            <Select id="expense-category" name="category" defaultValue="Operasional Kelas">
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Keterangan" htmlFor="expense-description">
          <Input id="expense-description" name="description" placeholder="Contoh: Beli spidol kelas" required />
        </Field>
        <Field label="Nominal (Rp)" htmlFor="expense-amount">
          <Input id="expense-amount" name="amount" type="number" min="1" step="1" placeholder="15000" required />
        </Field>
        {state.error ? (
          <p className="border-2 border-ink bg-coral-punch px-3 py-2 font-body text-body-sm text-ink">{state.error}</p>
        ) : null}
        {state.success ? (
          <p className="border-2 border-ink bg-acid-lime px-3 py-2 font-body text-body-sm text-ink">{state.success}</p>
        ) : null}
        <Button type="submit" variant="primary" disabled={pending}>
          <Icon name="add" /> {pending ? "Menyimpan..." : "Simpan Pengeluaran"}
        </Button>
      </form>
    </Card>
  );
}

export function ExpenseEditForm({
  expense,
}: {
  expense: { id: number; date: string; description: string; amount: number; category: string };
}) {
  const [state, formAction, pending] = useActionState(updateExpenseAction, initialState);

  return (
    <details>
      <summary className="font-label text-label-sm text-primary uppercase cursor-pointer">Edit</summary>
      <form action={formAction} className="flex flex-col gap-2 mt-2">
        <input type="hidden" name="id" value={expense.id} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <Input name="date" type="date" defaultValue={expense.date} required />
          <Select name="category" defaultValue={expense.category}>
            {Array.from(new Set([...categories, expense.category])).map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </Select>
        </div>
        <Input name="description" defaultValue={expense.description} required />
        <Input name="amount" type="number" min="1" step="1" defaultValue={expense.amount} required />
        {state.error ? <p className="font-body text-body-sm text-error">{state.error}</p> : null}
        {state.success ? <p className="font-body text-body-sm text-success">{state.success}</p> : null}
        <Button type="submit" size="sm" variant="primary" disabled={pending}>
          {pending ? "Menyimpan..." : "Simpan"}
        </Button>
      </form>
    </details>
  );
}
