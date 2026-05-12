import { createActor } from "@/backend";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useAppStore } from "@/store/appStore";
import type { CaLK, CatatanItem } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, BookText, ChevronRight, Printer } from "lucide-react";
import { useState } from "react";

function useCaLK(periodId?: string) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<CaLK | null>({
    queryKey: ["calk", periodId],
    queryFn: async () => {
      if (!actor || !periodId) return null;
      const res = await (
        actor as unknown as { getCatatan: (id: string) => Promise<unknown> }
      ).getCatatan(periodId);
      return res as CaLK | null;
    },
    enabled: !!actor && !isFetching && !!periodId,
  });
}

function CatatanSection({ item }: { item: CatatanItem }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-3 px-5 py-4 text-left hover:bg-muted/30 transition-smooth"
        data-ocid={`calk.section.${item.nomor}.toggle`}
        aria-expanded={open}
      >
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/15 font-display text-xs font-bold text-primary">
          {item.nomor}
        </span>
        <span className="flex-1 font-display text-sm font-semibold text-foreground">
          {item.judul}
        </span>
        <ChevronRight
          className={`size-4 text-muted-foreground transition-transform duration-200 ${
            open ? "rotate-90" : ""
          }`}
        />
      </button>
      {open && (
        <div className="border-t border-border px-5 py-4">
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
            {item.isi}
          </p>
        </div>
      )}
    </div>
  );
}

export default function CaLKPage() {
  const { selectedPeriodId, companyName } = useAppStore();
  const {
    data: calk,
    isLoading,
    isError,
  } = useCaLK(selectedPeriodId ?? undefined);

  return (
    <div className="p-6" data-ocid="calk.page">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-accent/15">
            <BookText className="size-4.5 text-accent-foreground" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-foreground">
              CaLK
            </h1>
            <p className="text-xs text-muted-foreground">
              Catatan atas Laporan Keuangan (PSAK 201)
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium text-muted-foreground transition-smooth hover:border-primary/50 hover:text-foreground print:hidden"
          data-ocid="calk.print_button"
        >
          <Printer className="size-3.5" />
          Cetak / PDF
        </button>
      </div>

      {isLoading && (
        <div
          className="flex items-center justify-center py-24"
          data-ocid="calk.loading_state"
        >
          <LoadingSpinner label="Memuat CaLK..." />
        </div>
      )}

      {isError && (
        <div
          className="flex flex-col items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-12 text-center"
          data-ocid="calk.error_state"
        >
          <AlertCircle className="size-8 text-destructive" />
          <p className="text-sm font-medium text-destructive">
            Gagal memuat CaLK
          </p>
        </div>
      )}

      {!isLoading && !isError && !calk && (
        <div
          className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-12 text-center"
          data-ocid="calk.empty_state"
        >
          <BookText className="size-10 text-muted-foreground/40" />
          <p className="font-display text-base font-semibold text-foreground">
            Belum ada data
          </p>
          <p className="text-xs text-muted-foreground">
            Pilih periode untuk melihat Catatan atas Laporan Keuangan.
          </p>
        </div>
      )}

      {calk && (
        <>
          {/* Report header */}
          <div className="mb-6 rounded-xl border border-border bg-card p-5 text-center">
            <p className="font-display text-lg font-bold text-foreground">
              {companyName}
            </p>
            <p className="mt-0.5 font-display text-base font-semibold text-foreground">
              CATATAN ATAS LAPORAN KEUANGAN (CaLK)
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Periode: {calk.periodName}
            </p>
          </div>

          {calk.catatan.length === 0 ? (
            <div
              className="rounded-xl border border-border bg-card p-10 text-center"
              data-ocid="calk.notes.empty_state"
            >
              <p className="text-sm text-muted-foreground">
                Belum ada catatan untuk periode ini.
              </p>
            </div>
          ) : (
            <div className="space-y-3" data-ocid="calk.notes.list">
              {calk.catatan.map((item) => (
                <CatatanSection key={item.nomor} item={item} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
