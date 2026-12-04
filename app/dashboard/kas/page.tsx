import { getStudents, getTreasuryData } from "@/lib/queries";
import { requireDashboardUser } from "@/lib/auth";
import { canManageTreasury } from "@/lib/roles";
import { addKasDateAction, deleteExpenseAction } from "@/lib/actions/treasury";
import { ExpenseComposer, ExpenseEditForm } from "@/components/dashboard/expense-forms";
import { PaymentCell } from "@/components/dashboard/payment-cell";
import { Badge, Button, Card, EmptyState, Icon, Input, SectionHeading, StatCard } from "@/components/ui";
import { formatDate, formatRupiah } from "@/lib/utils";

export default async function TreasuryPage() {
  const user = await requireDashboardUser();
  const [treasury, students] = await Promise.all([
    Promise.resolve(getTreasuryData()),
    Promise.resolve(getStudents()),
  ]);
  const canManage = canManageTreasury(user);

  const paymentMap = new Map(
    treasury.payments.map((payment) => [
      `${payment.studentId}|${payment.dateStr}`,
      payment.method,
    ]),
  );
  const totalCells = students.length * treasury.dates.length;

  return (
    <div className="flex flex-col gap-gutter-xl">
      <SectionHeading
        eyebrow="FINANCE // KAS"
        title="Kas Kelas"
        description="Iuran Rp 5.000 setiap Senin. Transparan untuk seluruh anggota."
        action={<Badge tone="lime">{treasury.dates.length} pekan tercatat</Badge>}
      />

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
        <StatCard label="Saldo" value={formatRupiah(treasury.totalBalance)} tone="lime" />
        <StatCard label="Pemasukan" value={formatRupiah(treasury.totalIncome)} tone="cyan" />
        <StatCard label="Pengeluaran" value={formatRupiah(treasury.totalExpense)} tone="coral" />
        <StatCard
          label="Pembayaran"
          value={treasury.paidCount}
          hint={`dari ${totalCells} slot`}
          tone="yellow"
        />
      </section>

      <section className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-3">
            <span className="font-label text-label-md uppercase">Legenda:</span>
            <span className="flex items-center gap-1 font-label text-label-sm">
              <span className="w-6 h-6 border-2 border-ink rounded-sm bg-cyber-cyan inline-block" /> Cash
            </span>
            <span className="flex items-center gap-1 font-label text-label-sm">
              <span className="w-6 h-6 border-2 border-ink rounded-sm bg-acid-lime inline-block" /> Transfer
            </span>
            <span className="flex items-center gap-1 font-label text-label-sm">
              <span className="w-6 h-6 border-2 border-ink rounded-sm bg-surface-low inline-block" /> Belum
            </span>
          </div>
          {canManage ? (
            <form action={addKasDateAction} className="flex items-center gap-gutter-sm">
              <Input name="dateStr" type="date" className="py-1.5 w-auto" required />
              <Button type="submit" size="sm" variant="primary">
                <Icon name="add" className="text-[16px]" /> Tambah Pekan
              </Button>
            </form>
          ) : null}
        </div>

        {treasury.dates.length === 0 ? (
          <EmptyState title="Belum ada pekan kas" description="Bendahara belum menambahkan tanggal iuran." />
        ) : (
          <div className="overflow-x-auto border-2 border-ink rounded-sm shadow-brutal bg-surface-lowest">
            <table className="w-full border-collapse min-w-[640px]">
              <thead>
                <tr className="bg-ink text-surface-low">
                  <th className="text-left font-label text-label-sm uppercase px-3 py-2 border-r-2 border-ink">
                    Mahasiswa
                  </th>
                  {treasury.dates.map((date) => (
                    <th
                      key={date.dateStr}
                      className="font-label text-label-sm uppercase px-2 py-2 border-r-2 border-ink whitespace-nowrap"
                    >
                      {date.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {students.map((student, index) => (
                  <tr
                    key={student.id}
                    className={index % 2 === 0 ? "bg-surface-lowest" : "bg-surface-low"}
                  >
                    <td className="px-3 py-1.5 border-r-2 border-t-2 border-ink">
                      <span className="font-title text-title-sm text-ink">{student.nickname}</span>
                      <span className="block font-label text-label-sm text-muted tabular">{student.nim}</span>
                    </td>
                    {treasury.dates.map((date) => (
                      <td
                        key={date.dateStr}
                        className="text-center px-2 py-1.5 border-r-2 border-t-2 border-ink"
                      >
                        <PaymentCell
                          studentId={student.id}
                          dateStr={date.dateStr}
                          method={paymentMap.get(`${student.id}|${date.dateStr}`) ?? null}
                          canManage={canManage}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-gutter-lg items-start">
        {canManage ? <ExpenseComposer /> : null}
        <section className="flex flex-col gap-gutter-md">
          <SectionHeading eyebrow="EXPENSES" title="Riwayat Pengeluaran" />
          {treasury.expenses.length === 0 ? (
            <EmptyState title="Belum ada pengeluaran" description="Semua pengeluaran akan tercatat di sini." />
          ) : (
            <div className="flex flex-col gap-gutter-sm">
              {treasury.expenses.map((expense) => (
                <Card key={expense.id} className="p-gutter-md flex flex-col gap-2">
                  <div className="flex flex-wrap items-start justify-between gap-gutter-sm">
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge tone="coral">{expense.category}</Badge>
                        <span className="font-label text-label-sm text-muted">
                          {formatDate(expense.date)} · {expense.recordedBy}
                        </span>
                      </div>
                      <span className="font-title text-title-md text-ink">{expense.description}</span>
                    </div>
                    <div className="flex items-center gap-gutter-sm">
                      <span className="font-headline text-title-lg text-ink tabular">
                        {formatRupiah(expense.amount)}
                      </span>
                      {canManage ? (
                        <form action={deleteExpenseAction}>
                          <input type="hidden" name="id" value={expense.id} />
                          <Button type="submit" size="sm" variant="coral">
                            <Icon name="delete" className="text-[16px]" />
                          </Button>
                        </form>
                      ) : null}
                    </div>
                  </div>
                  {canManage ? <ExpenseEditForm expense={expense} /> : null}
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
