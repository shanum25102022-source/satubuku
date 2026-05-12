import { CurrencyDisplay } from "@/components/ui/CurrencyDisplay";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Separator } from "@/components/ui/separator";
import { useLaporanArusKas } from "@/hooks/useDashboard";
import { useAppStore } from "@/store/appStore";
import type { ArusKasItem } from "@/types";
import { AlertCircle, Droplets, Printer } from "lucide-react";

function KasRow({ item }: { item: ArusKasItem }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-1 pl-4 text-sm">
      <span className="text-muted-foreground">{item.description}</span>
      <CurrencyDisplay
        amount={item.amount}
        showSign
        colored
        className="shrink-0 text-xs"
      />
    </div>
  );
}

function SectionTotal({ label, amount }: { label: string; amount: bigint }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t border-border py-1.5 text-sm font-semibold">
      <span className="text-foreground">{label}</span>
      <CurrencyDisplay amount={amount} showSign colored className="shrink-0" />
    </div>
  );
}

interface KasSectionProps {
  title: string;
  items: ArusKasItem[];
  total: bigint;
  ocid: string;
}

function KasSection({ title, items, total, ocid }: KasSectionProps) {
  return (
    <div
      className="rounded-xl border border-border bg-card overflow-hidden"
      data-ocid={ocid}
    >
      <div className="border-b border-border bg-muted/30 px-4 py-2.5">
        <h2 className="font-display text-sm font-semibold text-foreground">
          {title}
        </h2>
      </div>
      <div className="p-4 space-y-1">
        {items.length === 0 ? (
          <p className="py-2 pl-4 text-xs text-muted-foreground italic">
            Tidak ada transaksi
          </p>
        ) : (
          items.map((item) => (
            <KasRow key={`${ocid}-${item.description}`} item={item} />
          ))
        )}
        <SectionTotal label={`Arus Kas Bersih — ${title}`} amount={total} />
      </div>
    </div>
  );
}

export default function ArusKasPage() {
  const { selectedPeriodId, companyName } = useAppStore();
  const {
    data: arusKas,
    isLoading,
    isError,
  } = useLaporanArusKas(selectedPeriodId ?? undefined);

  return (
    <div className="p-6" data-ocid="arus_kas.page">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary/15">
            <Droplets className="size-4.5 text-primary" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-foreground">
              Laporan Arus Kas
            </h1>
            <p className="text-xs text-muted-foreground">
              Cash Flow Statement (PSAK 201)
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium text-muted-foreground transition-smooth hover:border-primary/50 hover:text-foreground print:hidden"
          data-ocid="arus_kas.print_button"
        >
          <Printer className="size-3.5" />
          Cetak / PDF
        </button>
      </div>

      {isLoading && (
        <div
          className="flex items-center justify-center py-24"
          data-ocid="arus_kas.loading_state"
        >
          <LoadingSpinner label="Memuat Laporan Arus Kas..." />
        </div>
      )}

      {isError && (
        <div
          className="flex flex-col items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-12 text-center"
          data-ocid="arus_kas.error_state"
        >
          <AlertCircle className="size-8 text-destructive" />
          <p className="text-sm font-medium text-destructive">
            Gagal memuat laporan
          </p>
        </div>
      )}

      {!isLoading && !isError && !arusKas && (
        <div
          className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-12 text-center"
          data-ocid="arus_kas.empty_state"
        >
          <Droplets className="size-10 text-muted-foreground/40" />
          <p className="font-display text-base font-semibold text-foreground">
            Belum ada data
          </p>
          <p className="text-xs text-muted-foreground">
            Pilih periode yang memiliki data jurnal untuk melihat Laporan Arus
            Kas.
          </p>
        </div>
      )}

      {arusKas && (
        <>
          {/* Report header */}
          <div className="mb-6 rounded-xl border border-border bg-card p-5 text-center">
            <p className="font-display text-lg font-bold text-foreground">
              {companyName}
            </p>
            <p className="mt-0.5 font-display text-base font-semibold text-foreground">
              LAPORAN ARUS KAS
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Periode: {arusKas.periodName}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              (Disajikan dalam Rupiah)
            </p>
          </div>

          {/* Kas awal */}
          <div className="mb-4 flex items-baseline justify-between rounded-lg border border-border bg-card px-4 py-3">
            <span className="text-sm font-semibold text-foreground">
              Saldo Kas Awal Periode
            </span>
            <CurrencyDisplay
              amount={arusKas.kasAwalPeriode}
              className="font-semibold"
            />
          </div>

          <div className="space-y-4" data-ocid="arus_kas.sections.list">
            <KasSection
              title="Aktivitas Operasi"
              items={arusKas.aktivitasOperasi}
              total={arusKas.totalAktivitasOperasi}
              ocid="arus_kas.operasi.panel"
            />
            <KasSection
              title="Aktivitas Investasi"
              items={arusKas.aktivitasInvestasi}
              total={arusKas.totalAktivitasInvestasi}
              ocid="arus_kas.investasi.panel"
            />
            <KasSection
              title="Aktivitas Pendanaan"
              items={arusKas.aktivitasPendanaan}
              total={arusKas.totalAktivitasPendanaan}
              ocid="arus_kas.pendanaan.panel"
            />
          </div>

          {/* Kenaikan/Penurunan Kas */}
          <div className="mt-4 rounded-lg border border-border bg-muted/30 px-4 py-3">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-foreground">
                Kenaikan / (Penurunan) Kas Bersih
              </span>
              <CurrencyDisplay
                amount={arusKas.kenaikanPenurunanKas}
                showSign
                colored
                className="font-semibold"
              />
            </div>
          </div>

          <Separator className="my-4" />

          {/* Saldo akhir */}
          <div className="flex items-baseline justify-between rounded-lg bg-primary/10 px-4 py-3">
            <span className="font-display text-sm font-bold text-primary">
              Saldo Kas Akhir Periode
            </span>
            <CurrencyDisplay
              amount={arusKas.kasAkhirPeriode}
              className="font-bold text-primary"
            />
          </div>
        </>
      )}
    </div>
  );
}
