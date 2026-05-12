import { CurrencyDisplay, formatIDR } from "@/components/ui/CurrencyDisplay";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useAccounts } from "@/hooks/useAccounts";
import {
  useCreateJournalEntry,
  useJournalEntry,
  usePostJournalEntry,
} from "@/hooks/useJournalEntries";
import { usePeriods } from "@/hooks/usePeriods";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/appStore";
import type { Account } from "@/types";
import { useRouter } from "@tanstack/react-router";
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Clock,
  Minus,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

// ─── Types ────────────────────────────────────────────────────────────────────
interface JournalLineRow {
  key: string;
  accountId: string;
  accountSearch: string;
  description: string;
  debit: string;
  credit: string;
  showDropdown: boolean;
}

function emptyLine(key: string): JournalLineRow {
  return {
    key,
    accountId: "",
    accountSearch: "",
    description: "",
    debit: "",
    credit: "",
    showDropdown: false,
  };
}

let keySeq = 0;
function nextKey() {
  keySeq += 1;
  return `line-${keySeq}`;
}

// ─── Account Combobox ─────────────────────────────────────────────────────────
function AccountCombobox({
  value,
  search,
  accounts,
  showDropdown,
  onSearch,
  onSelect,
  onFocus,
  onBlur,
  ocid,
}: {
  value: string;
  search: string;
  accounts: Account[];
  showDropdown: boolean;
  onSearch: (q: string) => void;
  onSelect: (account: Account) => void;
  onFocus: () => void;
  onBlur: () => void;
  ocid: string;
}) {
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return accounts
      .filter(
        (a) =>
          a.isActive &&
          (a.code.toLowerCase().includes(q) ||
            a.name.toLowerCase().includes(q)),
      )
      .slice(0, 10);
  }, [accounts, search]);

  const selected = accounts.find((a) => a.id === value);
  const displayValue = selected
    ? `${selected.code} – ${selected.name}`
    : search;

  return (
    <div className="relative">
      <Input
        value={showDropdown ? search : displayValue}
        onChange={(e) => onSearch(e.target.value)}
        onFocus={onFocus}
        onBlur={onBlur}
        placeholder="Cari kode/nama akun…"
        className="h-8 text-xs"
        autoComplete="off"
        data-ocid={ocid}
      />
      {showDropdown && filtered.length > 0 && (
        <div className="absolute z-50 mt-1 w-full min-w-64 rounded-lg border border-border bg-popover shadow-elevated overflow-hidden">
          {filtered.map((a) => (
            <button
              key={a.id}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                onSelect(a);
              }}
              className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-muted/60 transition-colors"
            >
              <span className="font-mono text-[11px] text-muted-foreground w-16 shrink-0">
                {a.code}
              </span>
              <span className="text-xs text-foreground truncate">{a.name}</span>
              <span className="ml-auto text-[10px] text-muted-foreground shrink-0">
                {a.accountType}
              </span>
            </button>
          ))}
        </div>
      )}
      {showDropdown && search.length >= 1 && filtered.length === 0 && (
        <div className="absolute z-50 mt-1 w-full rounded-lg border border-border bg-popover px-3 py-2 text-xs text-muted-foreground shadow-elevated">
          Akun tidak ditemukan
        </div>
      )}
    </div>
  );
}

// ─── View Mode (read-only) ────────────────────────────────────────────────────
function JurnalDetail({ id }: { id: string }) {
  const router = useRouter();
  const { data: entry, isLoading } = useJournalEntry(id);
  const { mutateAsync: postEntry, isPending: isPosting } =
    usePostJournalEntry();
  const [confirmPost, setConfirmPost] = useState(false);

  async function handlePost() {
    try {
      await postEntry(id);
      toast.success("Jurnal berhasil diposting");
      setConfirmPost(false);
    } catch {
      toast.error("Gagal memposting jurnal");
    }
  }

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" label="Memuat detail jurnal..." />
      </div>
    );
  }

  if (!entry) {
    return (
      <div
        className="flex flex-col items-center gap-3 py-16"
        data-ocid="jurnal_detail.error_state"
      >
        <AlertCircle className="size-8 text-destructive" />
        <p className="text-sm text-muted-foreground">
          Entri jurnal tidak ditemukan
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.navigate({ to: "/jurnal" })}
        >
          Kembali ke Daftar Jurnal
        </Button>
      </div>
    );
  }

  const balanced = entry.totalDebit === entry.totalCredit;
  const createdDate = entry.createdAt
    ? new Date(Number(entry.createdAt) / 1_000_000).toLocaleDateString(
        "id-ID",
        {
          day: "2-digit",
          month: "long",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        },
      )
    : "—";

  return (
    <div className="flex flex-col gap-6 p-6" data-ocid="jurnal_detail.page">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground mb-1">
            <a href="/" className="hover:text-foreground transition-colors">
              Beranda
            </a>
            <ChevronRight className="size-3" />
            <button
              type="button"
              onClick={() => router.navigate({ to: "/jurnal" })}
              className="hover:text-foreground transition-colors"
            >
              Jurnal Umum
            </button>
            <ChevronRight className="size-3" />
            <span className="text-foreground">{entry.entryNumber}</span>
          </div>
          <h1 className="font-display text-xl font-bold text-foreground">
            {entry.entryNumber}
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Dibuat: {createdDate}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.navigate({ to: "/jurnal" })}
            data-ocid="jurnal_detail.back_button"
          >
            Kembali
          </Button>
          {entry.status === "Draft" && (
            <Button
              size="sm"
              onClick={() => setConfirmPost(true)}
              disabled={isPosting}
              data-ocid="jurnal_detail.post_open_modal_button"
            >
              <Send className="size-3.5" />
              Posting Jurnal
            </Button>
          )}
        </div>
      </div>

      {/* Meta card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl border border-border bg-card p-4"
      >
        <div className="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-4">
          <div>
            <p className="text-[11px] text-muted-foreground">Tanggal</p>
            <p className="mt-0.5 text-sm font-medium">{entry.date}</p>
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground">No. Jurnal</p>
            <p className="mt-0.5 font-mono text-sm font-medium text-primary">
              {entry.entryNumber}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground">Referensi</p>
            <p className="mt-0.5 text-sm font-medium">
              {entry.reference || "—"}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground">Status</p>
            <div className="mt-1">
              {entry.status === "Terposting" ? (
                <Badge className="gap-1 bg-primary/15 text-primary border-0 text-[10px]">
                  <CheckCircle2 className="size-3" /> Terposting
                </Badge>
              ) : (
                <Badge className="gap-1 bg-accent/15 text-accent border-0 text-[10px]">
                  <Clock className="size-3" /> Draft
                </Badge>
              )}
            </div>
          </div>
        </div>
        {entry.description && (
          <>
            <Separator className="my-3" />
            <div>
              <p className="text-[11px] text-muted-foreground">Keterangan</p>
              <p className="mt-0.5 text-sm">{entry.description}</p>
            </div>
          </>
        )}
      </motion.div>

      {/* Lines table */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
        className="rounded-xl border border-border bg-card overflow-hidden"
        data-ocid="jurnal_detail.lines_table"
      >
        <div className="border-b border-border px-4 py-3">
          <h2 className="font-display text-sm font-semibold">Baris Jurnal</h2>
        </div>
        <div className="grid grid-cols-[0.8fr_1.5fr_2fr_1.2fr_1.2fr] bg-muted/30 border-b border-border">
          {["No.", "Akun", "Keterangan", "Debet (IDR)", "Kredit (IDR)"].map(
            (h) => (
              <div
                key={h}
                className="px-4 py-2 text-[11px] font-medium text-muted-foreground"
              >
                {h}
              </div>
            ),
          )}
        </div>

        {entry.lines.map((line, i) => (
          <div
            key={`${line.accountId}-${i}`}
            className="grid grid-cols-[0.8fr_1.5fr_2fr_1.2fr_1.2fr] border-b border-border/50 hover:bg-muted/10"
            data-ocid={`jurnal_detail.line.${i + 1}`}
          >
            <div className="px-4 py-3 text-xs text-muted-foreground">
              {i + 1}
            </div>
            <div className="px-4 py-3">
              <p className="font-mono text-[11px] text-muted-foreground">
                {line.accountCode}
              </p>
              <p className="text-xs font-medium">{line.accountName}</p>
            </div>
            <div className="px-4 py-3 text-xs text-muted-foreground">
              {line.description || "—"}
            </div>
            <div className="px-4 py-3 text-right">
              {line.debit > 0n ? (
                <CurrencyDisplay amount={line.debit} className="text-xs" />
              ) : (
                <span className="text-xs text-muted-foreground">—</span>
              )}
            </div>
            <div className="px-4 py-3 text-right">
              {line.credit > 0n ? (
                <CurrencyDisplay amount={line.credit} className="text-xs" />
              ) : (
                <span className="text-xs text-muted-foreground">—</span>
              )}
            </div>
          </div>
        ))}

        {/* Totals footer */}
        <div className="grid grid-cols-[0.8fr_1.5fr_2fr_1.2fr_1.2fr] border-t-2 border-border bg-muted/20">
          <div className="col-span-3 px-4 py-2.5">
            <div className="flex items-center gap-2">
              {balanced ? (
                <span className="flex items-center gap-1 text-[11px] text-primary">
                  <CheckCircle2 className="size-3.5" /> Saldo Seimbang
                </span>
              ) : (
                <span className="flex items-center gap-1 text-[11px] text-destructive">
                  <AlertCircle className="size-3.5" /> Saldo Tidak Seimbang
                </span>
              )}
            </div>
          </div>
          <div className="px-4 py-2.5 text-right">
            <CurrencyDisplay
              amount={entry.totalDebit}
              className="text-xs font-semibold"
            />
          </div>
          <div className="px-4 py-2.5 text-right">
            <CurrencyDisplay
              amount={entry.totalCredit}
              className="text-xs font-semibold"
            />
          </div>
        </div>
      </motion.div>

      {/* Post confirm dialog */}
      <AlertDialog open={confirmPost} onOpenChange={setConfirmPost}>
        <AlertDialogContent data-ocid="jurnal_detail.post_dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Posting Jurnal?</AlertDialogTitle>
            <AlertDialogDescription>
              Entri jurnal <strong>{entry.entryNumber}</strong> akan diposting
              dan tidak dapat diubah kembali ke Draft. Pastikan semua baris
              sudah benar.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="jurnal_detail.post_cancel_button">
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handlePost}
              disabled={isPosting}
              data-ocid="jurnal_detail.post_confirm_button"
            >
              {isPosting ? "Memposting…" : "Ya, Posting Sekarang"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ─── Create Mode ──────────────────────────────────────────────────────────────
function JurnalCreate() {
  const router = useRouter();
  const { selectedPeriodId } = useAppStore();
  const { data: accounts = [], isLoading: accountsLoading } = useAccounts();
  const { data: periods = [] } = usePeriods();
  const { mutateAsync: createEntry, isPending } = useCreateJournalEntry();

  // ── Form state ──
  const today = new Date().toISOString().split("T")[0];
  const [date, setDate] = useState(today);
  const [reference, setReference] = useState("");
  const [description, setDescription] = useState("");
  const [periodId, setPeriodId] = useState(
    selectedPeriodId ?? periods.find((p) => p.status === "Aktif")?.id ?? "",
  );
  const [lines, setLines] = useState<JournalLineRow[]>([
    emptyLine(nextKey()),
    emptyLine(nextKey()),
  ]);
  const [submitMode, setSubmitMode] = useState<"draft" | "post">("draft");
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  // Sync periodId when selectedPeriodId changes or periods load
  useEffect(() => {
    if (!periodId && periods.length > 0) {
      const active = periods.find((p) => p.status === "Aktif");
      if (active) setPeriodId(active.id);
    }
  }, [periods, periodId]);

  // ── Totals ──
  const totalDebit = useMemo(
    () =>
      lines.reduce((s, l) => {
        const n = Number.parseFloat(l.debit.replace(/[^0-9.-]/g, "")) || 0;
        return s + BigInt(Math.round(n));
      }, 0n),
    [lines],
  );
  const totalCredit = useMemo(
    () =>
      lines.reduce((s, l) => {
        const n = Number.parseFloat(l.credit.replace(/[^0-9.-]/g, "")) || 0;
        return s + BigInt(Math.round(n));
      }, 0n),
    [lines],
  );
  const balanced = totalDebit > 0n && totalDebit === totalCredit;
  const diff =
    totalDebit > totalCredit
      ? totalDebit - totalCredit
      : totalCredit - totalDebit;

  // ── Line helpers ──
  const updateLine = useCallback(
    (key: string, patch: Partial<JournalLineRow>) =>
      setLines((prev) =>
        prev.map((l) => (l.key === key ? { ...l, ...patch } : l)),
      ),
    [],
  );

  function addLine() {
    setLines((prev) => [...prev, emptyLine(nextKey())]);
  }

  function removeLine(key: string) {
    setLines((prev) => {
      if (prev.length <= 2) return prev;
      return prev.filter((l) => l.key !== key);
    });
  }

  // ── Validation ──
  function validate() {
    const errs: Record<string, string | undefined> = {};
    if (!date) errs.date = "Tanggal harus diisi";
    if (!periodId) errs.periodId = "Pilih periode akuntansi";
    if (!description.trim()) errs.description = "Keterangan harus diisi";
    lines.forEach((l, i) => {
      if (!l.accountId) errs[`line_${i}_account`] = "Pilih akun";
      const d = Number.parseFloat(l.debit) || 0;
      const c = Number.parseFloat(l.credit) || 0;
      if (d === 0 && c === 0)
        errs[`line_${i}_amount`] = "Isi debet atau kredit";
      if (d > 0 && c > 0) errs[`line_${i}_amount`] = "Tidak boleh keduanya isi";
    });
    if (!balanced)
      errs.balance =
        "Saldo Tidak Seimbang — total debet harus sama dengan kredit";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(mode: "draft" | "post") {
    setSubmitMode(mode);
    if (!validate()) return;
    try {
      const payload = {
        date,
        description,
        reference,
        periodId,
        status: mode === "post" ? "Terposting" : "Draft",
        lines: lines.map((l) => ({
          accountId: l.accountId,
          description: l.description,
          debit: BigInt(
            Math.round(
              Number.parseFloat(l.debit.replace(/[^0-9.-]/g, "")) || 0,
            ),
          ),
          credit: BigInt(
            Math.round(
              Number.parseFloat(l.credit.replace(/[^0-9.-]/g, "")) || 0,
            ),
          ),
        })),
      };
      await createEntry(payload);
      toast.success(
        mode === "post"
          ? "Jurnal berhasil diposting"
          : "Jurnal disimpan sebagai Draft",
      );
      router.navigate({ to: "/jurnal" });
    } catch {
      toast.error("Gagal menyimpan jurnal. Coba lagi.");
    }
  }

  const activePeriod = periods.find((p) => p.id === periodId);

  return (
    <div className="flex flex-col gap-6 p-6" data-ocid="jurnal_form.page">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground mb-1">
            <a href="/" className="hover:text-foreground transition-colors">
              Beranda
            </a>
            <ChevronRight className="size-3" />
            <button
              type="button"
              onClick={() => router.navigate({ to: "/jurnal" })}
              className="hover:text-foreground transition-colors"
            >
              Jurnal Umum
            </button>
            <ChevronRight className="size-3" />
            <span className="text-foreground">Buat Entri Baru</span>
          </div>
          <h1 className="font-display text-xl font-bold text-foreground">
            Buat Entri Jurnal
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Entri Jurnal Baru &bull; Metode Pembukuan Berpasangan
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.navigate({ to: "/jurnal" })}
          data-ocid="jurnal_form.cancel_button"
        >
          Batal
        </Button>
      </div>

      {/* Header fields */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl border border-border bg-card p-5"
      >
        <h2 className="font-display text-sm font-semibold mb-4">
          Informasi Jurnal
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Date */}
          <div className="space-y-1.5">
            <Label htmlFor="je-date" className="text-xs">
              Tanggal <span className="text-destructive">*</span>
            </Label>
            <Input
              id="je-date"
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setErrors((p) => {
                  const n = { ...p };
                  n.date = undefined;
                  return n;
                });
              }}
              className={cn("h-9 text-xs", errors.date && "border-destructive")}
              data-ocid="jurnal_form.date_input"
            />
            {errors.date && (
              <p
                className="text-[11px] text-destructive"
                data-ocid="jurnal_form.date_input.field_error"
              >
                {errors.date}
              </p>
            )}
          </div>

          {/* Reference */}
          <div className="space-y-1.5">
            <Label htmlFor="je-ref" className="text-xs">
              Referensi
            </Label>
            <Input
              id="je-ref"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="mis. INV-001, RCV-045"
              className="h-9 text-xs"
              data-ocid="jurnal_form.reference_input"
            />
          </div>

          {/* Period */}
          <div className="space-y-1.5">
            <Label htmlFor="je-period" className="text-xs">
              Periode <span className="text-destructive">*</span>
            </Label>
            <select
              id="je-period"
              value={periodId}
              onChange={(e) => {
                setPeriodId(e.target.value);
                setErrors((p) => {
                  const n = { ...p };
                  n.periodId = undefined;
                  return n;
                });
              }}
              className={cn(
                "h-9 w-full rounded-md border border-input bg-background px-3 text-xs",
                errors.periodId && "border-destructive",
              )}
              data-ocid="jurnal_form.period_select"
            >
              <option value="">Pilih Periode…</option>
              {periods.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.status})
                </option>
              ))}
            </select>
            {errors.periodId && (
              <p
                className="text-[11px] text-destructive"
                data-ocid="jurnal_form.period_select.field_error"
              >
                {errors.periodId}
              </p>
            )}
          </div>

          {/* Period status indicator */}
          <div className="space-y-1.5">
            <Label className="text-xs">Status Periode</Label>
            <div className="flex items-center h-9">
              {activePeriod ? (
                <Badge
                  className={cn(
                    "text-[10px] border-0",
                    activePeriod.status === "Aktif"
                      ? "bg-primary/15 text-primary"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  {activePeriod.status}
                </Badge>
              ) : (
                <span className="text-xs text-muted-foreground">—</span>
              )}
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="mt-4 space-y-1.5">
          <Label htmlFor="je-desc" className="text-xs">
            Keterangan <span className="text-destructive">*</span>
          </Label>
          <Textarea
            id="je-desc"
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              setErrors((p) => {
                const n = { ...p };
                n.description = undefined;
                return n;
              });
            }}
            placeholder="Uraian transaksi secara singkat dan jelas…"
            rows={2}
            className={cn(
              "text-xs resize-none",
              errors.description && "border-destructive",
            )}
            data-ocid="jurnal_form.description_textarea"
          />
          {errors.description && (
            <p
              className="text-[11px] text-destructive"
              data-ocid="jurnal_form.description_textarea.field_error"
            >
              {errors.description}
            </p>
          )}
        </div>
      </motion.div>

      {/* Lines table */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
        className="rounded-xl border border-border bg-card overflow-hidden"
        data-ocid="jurnal_form.lines_table"
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h2 className="font-display text-sm font-semibold">Baris Jurnal</h2>
          <span className="text-[11px] text-muted-foreground">
            {lines.length} baris
          </span>
        </div>

        {/* Column headers */}
        <div className="grid grid-cols-[0.4fr_2fr_2fr_1.2fr_1.2fr_40px] bg-muted/30 border-b border-border">
          {[
            "No.",
            "Akun",
            "Keterangan Baris",
            "Debet (IDR)",
            "Kredit (IDR)",
            "",
          ].map((h) => (
            <div
              key={h}
              className="px-3 py-2 text-[11px] font-medium text-muted-foreground"
            >
              {h}
            </div>
          ))}
        </div>

        {/* Lines */}
        {accountsLoading ? (
          <div className="p-6">
            <LoadingSpinner size="sm" label="Memuat daftar akun..." />
          </div>
        ) : (
          lines.map((line, i) => (
            <LineRow
              key={line.key}
              line={line}
              index={i}
              accounts={accounts}
              canRemove={lines.length > 2}
              errors={errors}
              onUpdate={updateLine}
              onRemove={removeLine}
              onClearError={(key) =>
                setErrors((p) => {
                  const n = { ...p };
                  delete n[key];
                  return n;
                })
              }
            />
          ))
        )}

        {/* Add line button */}
        <div className="border-t border-border/50 px-4 py-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={addLine}
            className="h-7 text-xs text-primary"
            data-ocid="jurnal_form.add_line_button"
          >
            <Plus className="size-3.5" />
            Tambah Baris
          </Button>
        </div>

        {/* Totals */}
        <div className="grid grid-cols-[0.4fr_2fr_2fr_1.2fr_1.2fr_40px] border-t-2 border-border bg-muted/20">
          <div className="col-span-3 flex items-center gap-3 px-3 py-3">
            {balanced ? (
              <span className="flex items-center gap-1.5 text-[11px] font-medium text-primary">
                <CheckCircle2 className="size-3.5" /> Saldo Seimbang
              </span>
            ) : totalDebit === 0n && totalCredit === 0n ? (
              <span className="text-[11px] text-muted-foreground">
                Isi jumlah debet dan kredit
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-[11px] font-medium text-destructive">
                <AlertCircle className="size-3.5" />
                Saldo Tidak Seimbang — selisih {formatIDR(diff)}
              </span>
            )}
          </div>
          <div className="flex items-center justify-end px-3 py-3">
            <CurrencyDisplay
              amount={totalDebit}
              className={cn(
                "text-xs font-semibold",
                balanced && "text-primary",
              )}
            />
          </div>
          <div className="flex items-center justify-end px-3 py-3">
            <CurrencyDisplay
              amount={totalCredit}
              className={cn(
                "text-xs font-semibold",
                balanced && "text-primary",
              )}
            />
          </div>
          <div />
        </div>
      </motion.div>

      {/* Balance error */}
      {errors.balance && (
        <div
          className="flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3"
          data-ocid="jurnal_form.balance_error_state"
        >
          <AlertCircle className="size-4 text-destructive shrink-0" />
          <p className="text-xs text-destructive">{errors.balance}</p>
        </div>
      )}

      {/* Action buttons */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15 }}
        className="flex items-center justify-end gap-3 rounded-xl border border-border bg-card px-5 py-4"
      >
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => router.navigate({ to: "/jurnal" })}
          data-ocid="jurnal_form.back_button"
        >
          Batal
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={isPending}
          onClick={() => handleSubmit("draft")}
          data-ocid="jurnal_form.save_draft_button"
        >
          {isPending && submitMode === "draft" ? (
            <LoadingSpinner size="sm" />
          ) : (
            <>
              <Minus className="size-3.5" />
              Simpan Draft
            </>
          )}
        </Button>
        <Button
          type="button"
          size="sm"
          disabled={isPending || !balanced}
          onClick={() => handleSubmit("post")}
          data-ocid="jurnal_form.post_submit_button"
        >
          {isPending && submitMode === "post" ? (
            <LoadingSpinner size="sm" />
          ) : (
            <>
              <Send className="size-3.5" />
              Posting Langsung
            </>
          )}
        </Button>
      </motion.div>
    </div>
  );
}

// ─── Line Row sub-component ───────────────────────────────────────────────────
function LineRow({
  line,
  index,
  accounts,
  canRemove,
  errors,
  onUpdate,
  onRemove,
  onClearError,
}: {
  line: JournalLineRow;
  index: number;
  accounts: Account[];
  canRemove: boolean;
  errors: Record<string, string | undefined>;
  onUpdate: (key: string, patch: Partial<JournalLineRow>) => void;
  onRemove: (key: string) => void;
  onClearError: (key: string) => void;
}) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function handleDebitChange(val: string) {
    onUpdate(line.key, { debit: val, credit: val ? "" : line.credit });
    onClearError(`line_${index}_amount`);
  }
  function handleCreditChange(val: string) {
    onUpdate(line.key, { credit: val, debit: val ? "" : line.debit });
    onClearError(`line_${index}_amount`);
  }

  const accountError = errors[`line_${index}_account`];
  const amountError = errors[`line_${index}_amount`];

  return (
    <div
      className={cn(
        "grid grid-cols-[0.4fr_2fr_2fr_1.2fr_1.2fr_40px] border-b border-border/50",
        (accountError || amountError) && "bg-destructive/5",
      )}
      data-ocid={`jurnal_form.line.${index + 1}`}
    >
      <div className="flex items-start px-3 py-2 pt-2.5">
        <span className="text-xs text-muted-foreground">{index + 1}</span>
      </div>

      <div className="px-2 py-2 space-y-1">
        <AccountCombobox
          value={line.accountId}
          search={line.accountSearch}
          accounts={accounts}
          showDropdown={line.showDropdown}
          onSearch={(q) => {
            onUpdate(line.key, {
              accountSearch: q,
              accountId: "",
              showDropdown: true,
            });
            onClearError(`line_${index}_account`);
          }}
          onSelect={(a) => {
            onUpdate(line.key, {
              accountId: a.id,
              accountSearch: `${a.code} – ${a.name}`,
              showDropdown: false,
            });
            onClearError(`line_${index}_account`);
          }}
          onFocus={() => {
            if (timerRef.current) clearTimeout(timerRef.current);
            onUpdate(line.key, { showDropdown: true });
          }}
          onBlur={() => {
            timerRef.current = setTimeout(
              () => onUpdate(line.key, { showDropdown: false }),
              200,
            );
          }}
          ocid={`jurnal_form.line_account.${index + 1}`}
        />
        {accountError && (
          <p
            className="text-[10px] text-destructive"
            data-ocid={`jurnal_form.line_account.${index + 1}.field_error`}
          >
            {accountError}
          </p>
        )}
      </div>

      <div className="px-2 py-2">
        <Input
          value={line.description}
          onChange={(e) => onUpdate(line.key, { description: e.target.value })}
          placeholder="Uraian baris…"
          className="h-8 text-xs"
          data-ocid={`jurnal_form.line_desc.${index + 1}`}
        />
      </div>

      <div className="px-2 py-2 space-y-1">
        <Input
          value={line.debit}
          onChange={(e) => handleDebitChange(e.target.value)}
          placeholder="0"
          type="number"
          min="0"
          className={cn(
            "h-8 text-xs text-right",
            amountError && !line.debit && "border-destructive",
          )}
          data-ocid={`jurnal_form.line_debit.${index + 1}`}
        />
      </div>

      <div className="px-2 py-2 space-y-1">
        <Input
          value={line.credit}
          onChange={(e) => handleCreditChange(e.target.value)}
          placeholder="0"
          type="number"
          min="0"
          className={cn(
            "h-8 text-xs text-right",
            amountError && !line.credit && "border-destructive",
          )}
          data-ocid={`jurnal_form.line_credit.${index + 1}`}
        />
        {amountError && (
          <p
            className="text-[10px] text-destructive"
            data-ocid={`jurnal_form.line_amount.${index + 1}.field_error`}
          >
            {amountError}
          </p>
        )}
      </div>

      <div className="flex items-start justify-center px-1 py-2 pt-2.5">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-6 text-muted-foreground hover:text-destructive disabled:opacity-30"
          disabled={!canRemove}
          onClick={() => onRemove(line.key)}
          data-ocid={`jurnal_form.line_remove.${index + 1}`}
        >
          <Trash2 className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}

// ─── Route-aware export ───────────────────────────────────────────────────────
export default function JurnalFormPage({
  mode,
  id,
}: {
  mode: "create" | "view";
  id?: string;
}) {
  if (mode === "view" && id) return <JurnalDetail id={id} />;
  return <JurnalCreate />;
}
