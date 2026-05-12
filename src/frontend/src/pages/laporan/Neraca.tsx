import { CurrencyDisplay } from "@/components/ui/CurrencyDisplay";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Separator } from "@/components/ui/separator";
import { useNeraca } from "@/hooks/useDashboard";
import { useAppStore } from "@/store/appStore";
import type { NeracaLine } from "@/types";
import { AlertCircle, Printer, Scale } from "lucide-react";

function LineRow({ line }: { line: NeracaLine }) {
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

function SectionTotal({ label, amount }: { label: string; amount: bigint }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t border-border py-1.5 pl-4 text-sm font-semibold">
      <span className="text-foreground">{label}</span>
      <CurrencyDisplay amount={amount} className="shrink-0" />
    </div>
  );
}

function GrandTotal({ label, amount }: { label: string; amount: bigint }) {
  return (
    <div className="flex items-baseline justify-between gap-4 rounded-md bg-primary/10 px-3 py-2 text-sm font-bold">
      <span className="text-primary">{label}</span>
      <CurrencyDisplay amount={amount} className="shrink-0 text-primary" />
    </div>
  );
}

export default function NeracaPage() {
  const { selectedPeriodId, companyName } = useAppStore();
  const {
    data: neraca,
    isLoading,
    isError,
  } = useNeraca(selectedPeriodId ?? undefined);

  const handlePrint = () => window.print();

  return (
    <div className="p-6" data-ocid="neraca.page">
      {/* Page Header */}
      <div className="mb-6 flex items-start justify-between print:mb-4">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary/15">
            <Scale className="size-4.5 text-primary" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-foreground">
              Neraca
            </h1>
            <p className="text-xs text-muted-foreground">
              Laporan Posisi Keuangan (PSAK 201)
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handlePrint}
          className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium text-muted-foreground transition-smooth hover:border-primary/50 hover:text-foreground print:hidden"
          data-ocid="neraca.print_button"
        >
          <Printer className="size-3.5" />
          Cetak / PDF
        </button>
      </div>

      {isLoading && (
        <div
          className="flex items-center justify-center py-24"
          data-ocid="neraca.loading_state"
        >
          <LoadingSpinner label="Memuat Neraca..." />
        </div>
      )}

      {isError && (
        <div
          className="flex flex-col items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-12 text-center"
          data-ocid="neraca.error_state"
        >
          <AlertCircle className="size-8 text-destructive" />
          <p className="text-sm font-medium text-destructive">
            Gagal memuat laporan
          </p>
        </div>
      )}

      {!isLoading && !isError && !neraca && (
        <div
          className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-12 text-center"
          data-ocid="neraca.empty_state"
        >
          <Scale className="size-10 text-muted-foreground/40" />
          <p className="font-display text-base font-semibold text-foreground">
            Belum ada data
          </p>
          <p className="text-xs text-muted-foreground">
            Pilih periode yang memiliki data jurnal untuk melihat Neraca.
          </p>
        </div>
      )}

      {neraca && (
        <>
          {/* Report Header */}
          <div className="mb-6 rounded-xl border border-border bg-card p-5 text-center print:rounded-none print:border-0 print:p-0">
            <p className="font-display text-lg font-bold text-foreground">
              {companyName}
            </p>
            <p className="mt-0.5 font-display text-base font-semibold text-foreground">
              NERACA
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Periode: {neraca.periodName}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              (Disajikan dalam Rupiah, kecuali dinyatakan lain)
            </p>
          </div>

          {/* Two-column layout */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Left: ASET */}
            <div
              className="rounded-xl border border-border bg-card overflow-hidden"
              data-ocid="neraca.aset.panel"
            >
              <div className="border-b border-border bg-muted/30 px-4 py-2.5">
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-foreground">
                  ASET
                </h2>
              </div>
              <div className="p-4 space-y-4">
                {/* Aset Lancar */}
                <div>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Aset Lancar
                  </p>
                  {neraca.asetLancar.map((line) => (
                    <LineRow key={`al-${line.accountCode}`} line={line} />
                  ))}
                  <SectionTotal
                    label="Jumlah Aset Lancar"
                    amount={neraca.totalAsetLancar}
                  />
                </div>
                <Separator />
                {/* Aset Tetap */}
                <div>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Aset Tetap
                  </p>
                  {neraca.asetTetap.map((line) => (
                    <LineRow key={`at-${line.accountCode}`} line={line} />
                  ))}
                  <SectionTotal
                    label="Jumlah Aset Tetap"
                    amount={neraca.totalAsetTetap}
                  />
                </div>
                <div className="pt-1">
                  <GrandTotal label="JUMLAH ASET" amount={neraca.totalAset} />
                </div>
              </div>
            </div>

            {/* Right: KEWAJIBAN + EKUITAS */}
            <div
              className="rounded-xl border border-border bg-card overflow-hidden"
              data-ocid="neraca.kewajiban_ekuitas.panel"
            >
              <div className="border-b border-border bg-muted/30 px-4 py-2.5">
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-foreground">
                  KEWAJIBAN &amp; EKUITAS
                </h2>
              </div>
              <div className="p-4 space-y-4">
                {/* Kewajiban Lancar */}
                <div>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Kewajiban Lancar
                  </p>
                  {neraca.kewajibanLancar.map((line) => (
                    <LineRow key={`kl-${line.accountCode}`} line={line} />
                  ))}
                  <SectionTotal
                    label="Jumlah Kewajiban Lancar"
                    amount={neraca.totalKewajibanLancar}
                  />
                </div>
                <Separator />
                {/* Kewajiban Jangka Panjang */}
                <div>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Kewajiban Jangka Panjang
                  </p>
                  {neraca.kewajibanJangkaPanjang.map((line) => (
                    <LineRow key={`kjp-${line.accountCode}`} line={line} />
                  ))}
                  <SectionTotal
                    label="Jumlah Kewajiban Jangka Panjang"
                    amount={neraca.totalKewajibanJangkaPanjang}
                  />
                </div>
                <Separator />
                {/* Ekuitas */}
                <div>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Ekuitas
                  </p>
                  {neraca.ekuitas.map((line) => (
                    <LineRow key={`ek-${line.accountCode}`} line={line} />
                  ))}
                  <SectionTotal
                    label="Jumlah Ekuitas"
                    amount={neraca.totalEkuitas}
                  />
                </div>
                <div className="pt-1">
                  <GrandTotal
                    label="JUMLAH KEWAJIBAN & EKUITAS"
                    amount={neraca.totalKewajibanDanEkuitas}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Balance check */}
          <div className="mt-4 rounded-lg border border-border bg-muted/30 px-4 py-2.5 text-xs text-muted-foreground flex items-center justify-between print:hidden">
            <span>Selisih Neraca</span>
            <CurrencyDisplay
              amount={neraca.totalAset - neraca.totalKewajibanDanEkuitas}
              colored
              className="text-xs font-mono"
            />
          </div>
        </>
      )}
    </div>
  );
}
