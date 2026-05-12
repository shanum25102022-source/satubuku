import { CurrencyDisplay } from "@/components/ui/CurrencyDisplay";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useTrialBalance } from "@/hooks/useDashboard";
import { useAppStore } from "@/store/appStore";
import { AlertCircle, ClipboardList, Printer } from "lucide-react";

export default function NeracaSaldoPage() {
  const { selectedPeriodId, companyName } = useAppStore();
  const {
    data: tb,
    isLoading,
    isError,
  } = useTrialBalance(selectedPeriodId ?? undefined);

  return (
    <div className="p-6" data-ocid="neraca_saldo.page">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary/15">
            <ClipboardList className="size-4.5 text-primary" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-foreground">
              Neraca Saldo
            </h1>
            <p className="text-xs text-muted-foreground">
              Trial Balance — Semua Akun Aktif
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium text-muted-foreground transition-smooth hover:border-primary/50 hover:text-foreground print:hidden"
          data-ocid="neraca_saldo.print_button"
        >
          <Printer className="size-3.5" />
          Cetak / PDF
        </button>
      </div>

      {isLoading && (
        <div
          className="flex items-center justify-center py-24"
          data-ocid="neraca_saldo.loading_state"
        >
          <LoadingSpinner label="Memuat Neraca Saldo..." />
        </div>
      )}

      {isError && (
        <div
          className="flex flex-col items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-12 text-center"
          data-ocid="neraca_saldo.error_state"
        >
          <AlertCircle className="size-8 text-destructive" />
          <p className="text-sm font-medium text-destructive">
            Gagal memuat laporan
          </p>
        </div>
      )}

      {!isLoading && !isError && !tb && (
        <div
          className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-12 text-center"
          data-ocid="neraca_saldo.empty_state"
        >
          <ClipboardList className="size-10 text-muted-foreground/40" />
          <p className="font-display text-base font-semibold text-foreground">
            Belum ada data
          </p>
          <p className="text-xs text-muted-foreground">
            Pilih periode yang memiliki data jurnal untuk melihat Neraca Saldo.
          </p>
        </div>
      )}

      {tb && (
        <>
          {/* Report header */}
          <div className="mb-6 rounded-xl border border-border bg-card p-5 text-center">
            <p className="font-display text-lg font-bold text-foreground">
              {companyName}
            </p>
            <p className="mt-0.5 font-display text-base font-semibold text-foreground">
              NERACA SALDO
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Periode: {tb.periodName}
            </p>
          </div>

          {/* Table */}
          <div
            className="rounded-xl border border-border bg-card overflow-hidden"
            data-ocid="neraca_saldo.table"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="px-4 py-3 text-left font-semibold text-xs uppercase tracking-wider text-muted-foreground w-16">
                      Kode
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                      Nama Akun
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-xs uppercase tracking-wider text-muted-foreground w-24">
                      Tipe
                    </th>
                    <th className="px-4 py-3 text-right font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                      Debet
                    </th>
                    <th className="px-4 py-3 text-right font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                      Kredit
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {tb.lines.map((line, idx) => (
                    <tr
                      key={line.accountCode}
                      className="hover:bg-muted/20 transition-colors"
                      data-ocid={`neraca_saldo.item.${idx + 1}`}
                    >
                      <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground">
                        {line.accountCode}
                      </td>
                      <td className="px-4 py-2.5 text-foreground">
                        {line.accountName}
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                          {line.accountType}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        {line.debit > 0n ? (
                          <CurrencyDisplay
                            amount={line.debit}
                            className="text-xs"
                          />
                        ) : (
                          <span className="text-xs text-muted-foreground/40">
                            —
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        {line.credit > 0n ? (
                          <CurrencyDisplay
                            amount={line.credit}
                            className="text-xs"
                          />
                        ) : (
                          <span className="text-xs text-muted-foreground/40">
                            —
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
                {/* Totals footer */}
                <tfoot>
                  <tr className="border-t-2 border-border bg-muted/30 font-bold">
                    <td className="px-4 py-3" colSpan={3}>
                      <span className="text-xs uppercase tracking-wider text-foreground">
                        TOTAL
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <CurrencyDisplay
                        amount={tb.totalDebit}
                        className="text-sm font-bold"
                      />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <CurrencyDisplay
                        amount={tb.totalCredit}
                        className="text-sm font-bold"
                      />
                    </td>
                  </tr>
                  {tb.totalDebit !== tb.totalCredit && (
                    <tr className="bg-destructive/10">
                      <td className="px-4 py-2" colSpan={3}>
                        <span className="text-xs text-destructive font-medium">
                          ⚠ Selisih Debet–Kredit
                        </span>
                      </td>
                      <td className="px-4 py-2 text-right" colSpan={2}>
                        <CurrencyDisplay
                          amount={tb.totalDebit - tb.totalCredit}
                          colored
                          className="text-xs font-medium"
                        />
                      </td>
                    </tr>
                  )}
                </tfoot>
              </table>
            </div>
          </div>

          <p className="mt-3 text-center text-[10px] text-muted-foreground">
            {tb.lines.length} akun ditampilkan &bull; Periode: {tb.periodName}
          </p>
        </>
      )}
    </div>
  );
}
