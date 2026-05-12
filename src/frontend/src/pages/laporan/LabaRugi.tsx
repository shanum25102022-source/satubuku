import { CurrencyDisplay } from "@/components/ui/CurrencyDisplay";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Separator } from "@/components/ui/separator";
import { useLaporanLabaRugi } from "@/hooks/useDashboard";
import { useAppStore } from "@/store/appStore";
import type { LabaRugiLine } from "@/types";
import { AlertCircle, Printer, TrendingUp } from "lucide-react";

function LineRow({ line }: { line: LabaRugiLine }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-1 pl-4 text-sm">
      <span className="text-muted-foreground">
        <span className="font-mono text-xs text-muted-foreground/60 mr-2">
          {line.accountCode}
        </span>
        {line.accountName}
      </span>
      <CurrencyDisplay amount={line.amount} className="shrink-0 text-xs" />
    </div>
  );
}

function SubtotalRow({
  label,
  amount,
  indent = false,
}: { label: string; amount: bigint; indent?: boolean }) {
  return (
    <div
      className={`flex items-baseline justify-between gap-4 border-t border-border py-1.5 text-sm font-semibold ${
        indent ? "pl-4" : ""
      }`}
    >
      <span className="text-foreground">{label}</span>
      <CurrencyDisplay amount={amount} className="shrink-0" />
    </div>
  );
}

function HighlightRow({
  label,
  amount,
  variant = "default",
}: {
  label: string;
  amount: bigint;
  variant?: "default" | "primary" | "accent";
}) {
  const styles = {
    default: "bg-muted/40 text-foreground",
    primary: "bg-primary/10 text-primary",
    accent: "bg-accent/10 text-accent-foreground",
  };
  return (
    <div
      className={`flex items-baseline justify-between gap-4 rounded-md px-3 py-2.5 text-sm font-bold ${styles[variant]}`}
    >
      <span>{label}</span>
      <CurrencyDisplay amount={amount} className="shrink-0" />
    </div>
  );
}

export default function LabaRugiPage() {
  const { selectedPeriodId, companyName } = useAppStore();
  const {
    data: labaRugi,
    isLoading,
    isError,
  } = useLaporanLabaRugi(selectedPeriodId ?? undefined);

  return (
    <div className="p-6" data-ocid="laba_rugi.page">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-accent/15">
            <TrendingUp className="size-4.5 text-accent-foreground" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-foreground">
              Laba Rugi
            </h1>
            <p className="text-xs text-muted-foreground">
              Laporan Laba Rugi Komprehensif (PSAK 201)
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium text-muted-foreground transition-smooth hover:border-primary/50 hover:text-foreground print:hidden"
          data-ocid="laba_rugi.print_button"
        >
          <Printer className="size-3.5" />
          Cetak / PDF
        </button>
      </div>

      {isLoading && (
        <div
          className="flex items-center justify-center py-24"
          data-ocid="laba_rugi.loading_state"
        >
          <LoadingSpinner label="Memuat Laporan Laba Rugi..." />
        </div>
      )}

      {isError && (
        <div
          className="flex flex-col items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-12 text-center"
          data-ocid="laba_rugi.error_state"
        >
          <AlertCircle className="size-8 text-destructive" />
          <p className="text-sm font-medium text-destructive">
            Gagal memuat laporan
          </p>
        </div>
      )}

      {!isLoading && !isError && !labaRugi && (
        <div
          className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-12 text-center"
          data-ocid="laba_rugi.empty_state"
        >
          <TrendingUp className="size-10 text-muted-foreground/40" />
          <p className="font-display text-base font-semibold text-foreground">
            Belum ada data
          </p>
          <p className="text-xs text-muted-foreground">
            Pilih periode yang memiliki data jurnal untuk melihat Laporan Laba
            Rugi.
          </p>
        </div>
      )}

      {labaRugi && (
        <>
          {/* Report header */}
          <div className="mb-6 rounded-xl border border-border bg-card p-5 text-center">
            <p className="font-display text-lg font-bold text-foreground">
              {companyName}
            </p>
            <p className="mt-0.5 font-display text-base font-semibold text-foreground">
              LAPORAN LABA RUGI KOMPREHENSIF
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Periode: {labaRugi.periodName}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              (Disajikan dalam Rupiah)
            </p>
          </div>

          <div
            className="rounded-xl border border-border bg-card overflow-hidden"
            data-ocid="laba_rugi.report.panel"
          >
            <div className="p-5 space-y-4">
              {/* Pendapatan */}
              <div>
                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Pendapatan
                </p>
                {labaRugi.pendapatan.map((line) => (
                  <LineRow key={`p-${line.accountCode}`} line={line} />
                ))}
                <SubtotalRow
                  label="Jumlah Pendapatan"
                  amount={labaRugi.totalPendapatan}
                />
              </div>

              <Separator />

              {/* Beban Pokok */}
              <div>
                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Beban Pokok Penjualan
                </p>
                {labaRugi.bebanPokok.map((line) => (
                  <LineRow key={`bp-${line.accountCode}`} line={line} />
                ))}
                <SubtotalRow
                  label="Jumlah Beban Pokok"
                  amount={labaRugi.totalBebanPokok}
                />
              </div>

              <HighlightRow
                label="LABA KOTOR"
                amount={labaRugi.labaKotor}
                variant="default"
              />

              <Separator />

              {/* Beban Operasional */}
              <div>
                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Beban Operasional
                </p>
                {labaRugi.bebanOperasional.map((line) => (
                  <LineRow key={`bo-${line.accountCode}`} line={line} />
                ))}
                <SubtotalRow
                  label="Jumlah Beban Operasional"
                  amount={labaRugi.totalBebanOperasional}
                />
              </div>

              <HighlightRow
                label="LABA OPERASIONAL"
                amount={labaRugi.labaKotor - labaRugi.totalBebanOperasional}
                variant="accent"
              />

              <Separator />

              {/* Laba Bersih */}
              <HighlightRow
                label="LABA BERSIH PERIODE BERJALAN"
                amount={labaRugi.labaBersih}
                variant="primary"
              />
            </div>
          </div>

          {/* Margin summary */}
          <div className="mt-4 grid grid-cols-3 gap-3">
            {[
              {
                label: "Marjin Kotor",
                value:
                  labaRugi.totalPendapatan > 0n
                    ? `${((Number(labaRugi.labaKotor) / Number(labaRugi.totalPendapatan)) * 100).toFixed(1)}%`
                    : "—",
              },
              {
                label: "Marjin Operasional",
                value:
                  labaRugi.totalPendapatan > 0n
                    ? `${(((Number(labaRugi.labaKotor) - Number(labaRugi.totalBebanOperasional)) / Number(labaRugi.totalPendapatan)) * 100).toFixed(1)}%`
                    : "—",
              },
              {
                label: "Marjin Bersih",
                value:
                  labaRugi.totalPendapatan > 0n
                    ? `${((Number(labaRugi.labaBersih) / Number(labaRugi.totalPendapatan)) * 100).toFixed(1)}%`
                    : "—",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-lg border border-border bg-card px-4 py-3 text-center"
              >
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                  {stat.label}
                </p>
                <p className="mt-1 font-display text-lg font-bold text-foreground">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
