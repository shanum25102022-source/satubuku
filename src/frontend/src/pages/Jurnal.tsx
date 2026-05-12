import { CurrencyDisplay } from "@/components/ui/CurrencyDisplay";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useJournalEntries,
  usePostJournalEntry,
} from "@/hooks/useJournalEntries";
import { usePeriods } from "@/hooks/usePeriods";
import { useAppStore } from "@/store/appStore";
import type { JournalEntryView, JournalStatus } from "@/types";
import { useRouter } from "@tanstack/react-router";
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Eye,
  FilePlus,
  FileText,
  Filter,
  Search,
} from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

function StatusBadge({ status }: { status: JournalStatus }) {
  if (status === "Terposting") {
    return (
      <Badge className="gap-1 bg-primary/15 text-primary hover:bg-primary/20 border-0 text-[10px] font-medium">
        <CheckCircle2 className="size-3" />
        Terposting
      </Badge>
    );
  }
  return (
    <Badge className="gap-1 bg-accent/15 text-accent hover:bg-accent/20 border-0 text-[10px] font-medium">
      <Clock className="size-3" />
      Draft
    </Badge>
  );
}

function TableSkeleton() {
  const rows = ["sk1", "sk2", "sk3", "sk4", "sk5"];
  const cells = ["c1", "c2", "c3", "c4", "c5", "c6", "c7"];
  return (
    <div className="space-y-0">
      {rows.map((rid) => (
        <div
          key={rid}
          className="grid grid-cols-[1fr_1.2fr_2fr_1.1fr_1.1fr_0.8fr_auto] border-b border-border/50 gap-4 px-4 py-3"
        >
          {cells.map((cid) => (
            <Skeleton key={`${rid}-${cid}`} className="h-4 w-full" />
          ))}
        </div>
      ))}
    </div>
  );
}

export default function JurnalPage() {
  const router = useRouter();
  const { selectedPeriodId, setSelectedPeriodId } = useAppStore();
  const { data: periods = [] } = usePeriods();

  const [statusFilter, setStatusFilter] = useState<JournalStatus | "Semua">(
    "Semua",
  );
  const [searchText, setSearchText] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const {
    data: entries = [],
    isLoading,
    error,
    refetch,
  } = useJournalEntries(selectedPeriodId ?? undefined);

  const { mutateAsync: postEntry, isPending: isPosting } =
    usePostJournalEntry();

  const filtered = useMemo(() => {
    return entries.filter((e) => {
      if (statusFilter !== "Semua" && e.status !== statusFilter) return false;
      if (searchText) {
        const q = searchText.toLowerCase();
        if (
          !e.entryNumber.toLowerCase().includes(q) &&
          !e.description.toLowerCase().includes(q) &&
          !e.reference.toLowerCase().includes(q)
        )
          return false;
      }
      if (dateFrom && e.date < dateFrom) return false;
      if (dateTo && e.date > dateTo) return false;
      return true;
    });
  }, [entries, statusFilter, searchText, dateFrom, dateTo]);

  const totalDebit = useMemo(
    () => filtered.reduce((s, e) => s + e.totalDebit, 0n),
    [filtered],
  );
  const totalCredit = useMemo(
    () => filtered.reduce((s, e) => s + e.totalCredit, 0n),
    [filtered],
  );

  async function handlePost(entry: JournalEntryView) {
    try {
      await postEntry(entry.id);
      toast.success(`Jurnal ${entry.entryNumber} berhasil diposting`);
    } catch {
      toast.error("Gagal memposting jurnal");
    }
  }

  const draftCount = entries.filter((e) => e.status === "Draft").length;
  const postedCount = entries.filter((e) => e.status === "Terposting").length;

  return (
    <div className="flex flex-col gap-6 p-6" data-ocid="jurnal.page">
      {/* Page header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground mb-1">
            <a href="/" className="hover:text-foreground transition-colors">
              Beranda
            </a>
            <ChevronRight className="size-3" />
            <span className="text-foreground">Jurnal Umum</span>
          </div>
          <h1 className="font-display text-xl font-bold text-foreground">
            Jurnal Umum
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            {entries.length} entri &bull; {draftCount} Draft &bull;{" "}
            {postedCount} Terposting
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => router.navigate({ to: "/jurnal/baru" })}
          data-ocid="jurnal.new_entry_button"
        >
          <FilePlus className="size-3.5" />
          Buat Entri Jurnal
        </Button>
      </div>

      {/* Summary stats */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="grid grid-cols-1 sm:grid-cols-4 gap-3"
      >
        <div className="rounded-xl border border-border bg-card p-3">
          <p className="text-[11px] text-muted-foreground mb-1">Total Entri</p>
          <p className="font-display text-2xl font-bold text-foreground">
            {entries.length}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-3">
          <p className="text-[11px] text-muted-foreground mb-1">Draft</p>
          <p className="font-display text-2xl font-bold text-accent">
            {draftCount}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-3">
          <p className="text-[11px] text-muted-foreground mb-1">Terposting</p>
          <p className="font-display text-2xl font-bold text-primary">
            {postedCount}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-3">
          <p className="text-[11px] text-muted-foreground mb-1">Total Debet</p>
          <CurrencyDisplay
            amount={totalDebit}
            className="text-sm font-semibold"
          />
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: 0.05 }}
        className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card px-4 py-3"
        data-ocid="jurnal.filters"
      >
        <Filter className="size-4 text-muted-foreground shrink-0" />

        {/* Period filter */}
        <Select
          value={selectedPeriodId ?? "semua"}
          onValueChange={(v) => setSelectedPeriodId(v === "semua" ? null : v)}
        >
          <SelectTrigger
            className="h-8 w-44 text-xs"
            data-ocid="jurnal.period_select"
          >
            <SelectValue placeholder="Semua Periode" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="semua">Semua Periode</SelectItem>
            {periods.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Status filter */}
        <Select
          value={statusFilter}
          onValueChange={(v) => setStatusFilter(v as JournalStatus | "Semua")}
        >
          <SelectTrigger
            className="h-8 w-36 text-xs"
            data-ocid="jurnal.status_select"
          >
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Semua">Semua Status</SelectItem>
            <SelectItem value="Draft">Draft</SelectItem>
            <SelectItem value="Terposting">Terposting</SelectItem>
          </SelectContent>
        </Select>

        {/* Date range */}
        <div className="flex items-center gap-1.5">
          <Input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="h-8 w-36 text-xs"
            placeholder="Dari tanggal"
            data-ocid="jurnal.date_from_input"
          />
          <span className="text-xs text-muted-foreground">–</span>
          <Input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="h-8 w-36 text-xs"
            placeholder="Sampai tanggal"
            data-ocid="jurnal.date_to_input"
          />
        </div>

        {/* Search */}
        <div className="relative flex-1 min-w-48">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
          <Input
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Cari no. jurnal, keterangan, referensi…"
            className="h-8 pl-8 text-xs"
            data-ocid="jurnal.search_input"
          />
        </div>
      </motion.div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="rounded-xl border border-border bg-card overflow-hidden"
        data-ocid="jurnal.table"
      >
        {/* Table header */}
        <div className="grid grid-cols-[0.8fr_1fr_2fr_1.1fr_1.1fr_0.9fr_80px] bg-muted/30 border-b border-border">
          {[
            "Tanggal",
            "Referensi",
            "Keterangan",
            "Jumlah Debet",
            "Jumlah Kredit",
            "Status",
            "",
          ].map((h) => (
            <div
              key={h}
              className="px-4 py-2.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground"
            >
              {h}
            </div>
          ))}
        </div>

        {isLoading ? (
          <TableSkeleton />
        ) : error ? (
          <div className="p-6">
            <ErrorMessage onRetry={() => refetch()} />
          </div>
        ) : filtered.length === 0 ? (
          <div
            className="flex flex-col items-center gap-3 py-16 text-center"
            data-ocid="jurnal.empty_state"
          >
            <div className="flex size-14 items-center justify-center rounded-2xl border border-border bg-muted/40">
              <BookOpen className="size-6 text-muted-foreground/60" />
            </div>
            <div>
              <p className="font-display text-sm font-semibold text-foreground">
                Belum ada entri jurnal
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {searchText || statusFilter !== "Semua"
                  ? "Tidak ada jurnal yang sesuai filter. Coba ubah kriteria pencarian."
                  : "Buat entri jurnal pertama untuk periode ini."}
              </p>
            </div>
            {!searchText && statusFilter === "Semua" && (
              <Button
                size="sm"
                onClick={() => router.navigate({ to: "/jurnal/baru" })}
                data-ocid="jurnal.empty_state_create_button"
              >
                <FilePlus className="size-3.5" />
                Buat Entri Jurnal
              </Button>
            )}
          </div>
        ) : (
          <>
            {filtered.map((entry, i) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.15, delay: i * 0.03 }}
                className="grid grid-cols-[0.8fr_1fr_2fr_1.1fr_1.1fr_0.9fr_80px] border-b border-border/50 hover:bg-muted/20 transition-colors group"
                data-ocid={`jurnal.item.${i + 1}`}
              >
                <div className="flex items-center px-4 py-3">
                  <span className="text-xs text-muted-foreground font-mono">
                    {entry.date}
                  </span>
                </div>
                <div className="flex items-center px-4 py-3">
                  <button
                    type="button"
                    onClick={() =>
                      router.navigate({ to: `/jurnal/${entry.id}` })
                    }
                    className="text-xs font-medium text-primary hover:underline text-left"
                    data-ocid={`jurnal.entry_link.${i + 1}`}
                  >
                    {entry.entryNumber || entry.reference || "—"}
                  </button>
                </div>
                <div className="flex items-center px-4 py-3">
                  <span className="text-xs text-foreground line-clamp-2 leading-relaxed">
                    {entry.description || "—"}
                  </span>
                </div>
                <div className="flex items-center justify-end px-4 py-3">
                  <CurrencyDisplay
                    amount={entry.totalDebit}
                    className="text-xs"
                  />
                </div>
                <div className="flex items-center justify-end px-4 py-3">
                  <CurrencyDisplay
                    amount={entry.totalCredit}
                    className="text-xs"
                  />
                </div>
                <div className="flex items-center px-4 py-3">
                  <StatusBadge status={entry.status} />
                </div>
                <div className="flex items-center justify-center gap-1 px-2 py-3">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-7 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() =>
                      router.navigate({ to: `/jurnal/${entry.id}` })
                    }
                    title="Lihat detail"
                    data-ocid={`jurnal.view_button.${i + 1}`}
                  >
                    <Eye className="size-3.5" />
                  </Button>
                  {entry.status === "Draft" && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-7 opacity-0 group-hover:opacity-100 transition-opacity text-primary"
                      onClick={() => handlePost(entry)}
                      disabled={isPosting}
                      title="Posting jurnal"
                      data-ocid={`jurnal.post_button.${i + 1}`}
                    >
                      <CheckCircle2 className="size-3.5" />
                    </Button>
                  )}
                </div>
              </motion.div>
            ))}

            {/* Footer totals */}
            <div className="grid grid-cols-[0.8fr_1fr_2fr_1.1fr_1.1fr_0.9fr_80px] border-t border-border bg-muted/20 px-0 py-0">
              <div className="col-span-3 flex items-center px-4 py-2.5">
                <span className="text-[11px] font-medium text-muted-foreground">
                  Total {filtered.length} entri ditampilkan
                </span>
              </div>
              <div className="flex items-center justify-end px-4 py-2.5">
                <CurrencyDisplay
                  amount={totalDebit}
                  className="text-xs font-semibold"
                />
              </div>
              <div className="flex items-center justify-end px-4 py-2.5">
                <CurrencyDisplay
                  amount={totalCredit}
                  className="text-xs font-semibold"
                />
              </div>
              <div className="col-span-2" />
            </div>
          </>
        )}
      </motion.div>

      {/* Bottom load indicator */}
      {isLoading && (
        <div
          className="flex items-center justify-center gap-2 py-4"
          data-ocid="jurnal.loading_state"
        >
          <LoadingSpinner size="sm" label="Memuat data jurnal..." />
        </div>
      )}
    </div>
  );
}
