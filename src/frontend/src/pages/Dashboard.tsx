import { CurrencyDisplay } from "@/components/ui/CurrencyDisplay";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useDashboard,
  useLaporanArusKas,
  useLaporanLabaRugi,
  useNeraca,
} from "@/hooks/useDashboard";
import { useJournalEntries } from "@/hooks/useJournalEntries";
import { useActivePeriod, usePeriods } from "@/hooks/usePeriods";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/appStore";
import { useRouter } from "@tanstack/react-router";
import {
  ArrowRight,
  Banknote,
  BarChart3,
  BookOpen,
  Calendar,
  FileText,
  PiggyBank,
  Plus,
  Scale,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { motion } from "motion/react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

// ─── Demo data for initial / offline load ────────────────────────────────────
const DEMO_SUMMARY = {
  companyName: "PT Nusantara Mandiri",
  activePeriodName: "Oktober 2024",
  totalAset: BigInt(2_800_000_000),
  totalKewajiban: BigInt(480_000_000),
  totalEkuitas: BigInt(2_320_000_000),
  totalPendapatan: BigInt(2_000_000_000),
  totalBeban: BigInt(200_000_000),
  labaBersih: BigInt(25_000_000),
  jumlahAkun: 42,
  jumlahJurnalDraft: 3,
  jumlahJurnalPosted: 28,
  recentEntries: [],
};

const DEMO_MONTHLY_DATA = [
  { bulan: "Jan", pendapatan: 180_000_000, beban: 85_000_000 },
  { bulan: "Feb", pendapatan: 200_000_000, beban: 90_000_000 },
  { bulan: "Mar", pendapatan: 175_000_000, beban: 78_000_000 },
  { bulan: "Apr", pendapatan: 220_000_000, beban: 95_000_000 },
  { bulan: "Mei", pendapatan: 195_000_000, beban: 88_000_000 },
  { bulan: "Jun", pendapatan: 240_000_000, beban: 110_000_000 },
  { bulan: "Jul", pendapatan: 210_000_000, beban: 92_000_000 },
  { bulan: "Agu", pendapatan: 230_000_000, beban: 98_000_000 },
  { bulan: "Sep", pendapatan: 205_000_000, beban: 85_000_000 },
  { bulan: "Okt", pendapatan: 250_000_000, beban: 105_000_000 },
  { bulan: "Nov", pendapatan: 270_000_000, beban: 120_000_000 },
  { bulan: "Des", pendapatan: 300_000_000, beban: 130_000_000 },
];

// ─── Format number for chart axis ─────────────────────────────────────────
function formatJuta(value: number): string {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)}M`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(0)}Jt`;
  return String(value);
}

// ─── KPI Stat Card ────────────────────────────────────────────────────────
function StatCard({
  title,
  amount,
  icon: Icon,
  trend,
  colored = false,
  delay = 0,
  ocid,
}: {
  title: string;
  amount: bigint;
  icon: React.ElementType;
  trend?: number;
  colored?: boolean;
  delay?: number;
  ocid: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      className="rounded-xl border border-border bg-card p-4"
      data-ocid={ocid}
    >
      <div className="mb-3 flex items-center justify-between">
        <p className="text-xs text-muted-foreground">{title}</p>
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10">
          <Icon className="size-4 text-primary" />
        </div>
      </div>
      <CurrencyDisplay
        amount={amount}
        colored={colored}
        className="text-xl font-semibold font-display"
      />
      {trend !== undefined && (
        <div
          className={cn(
            "mt-1 flex items-center gap-1 text-[11px]",
            trend >= 0 ? "text-primary" : "text-destructive",
          )}
        >
          {trend >= 0 ? (
            <TrendingUp className="size-3" />
          ) : (
            <TrendingDown className="size-3" />
          )}
          <span>{Math.abs(trend).toFixed(2)}% dari periode lalu</span>
        </div>
      )}
    </motion.div>
  );
}

// ─── Mini Report Card ─────────────────────────────────────────────────────
function MiniReportCard({
  title,
  rows,
  href,
  linkLabel,
  ocid,
  delay = 0,
  isLoading = false,
}: {
  title: string;
  rows: { label: string; amount: bigint }[];
  href: string;
  linkLabel: string;
  ocid: string;
  delay?: number;
  isLoading?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      className="rounded-xl border border-border bg-card"
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h3 className="font-display text-sm font-semibold">{title}</h3>
      </div>
      <div className="space-y-2 p-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-4">
            <LoadingSpinner size="sm" />
          </div>
        ) : (
          rows.map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between text-xs"
            >
              <span className="text-muted-foreground">{row.label}</span>
              <CurrencyDisplay
                amount={row.amount}
                colored
                className="text-xs"
              />
            </div>
          ))
        )}
      </div>
      <div className="border-t border-border px-4 py-2">
        <a
          href={href}
          className="flex items-center gap-1 text-[11px] text-primary hover:underline"
          data-ocid={ocid}
        >
          {linkLabel} <ArrowRight className="size-3" />
        </a>
      </div>
    </motion.div>
  );
}

// ─── Custom Recharts Tooltip ───────────────────────────────────────────────
function ChartTooltipContent({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; fill: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 shadow-elevated">
      <p className="mb-1 text-xs font-semibold text-foreground">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 text-[11px]">
          <span
            className="inline-block size-2 rounded-full"
            style={{ background: p.fill }}
          />
          <span className="text-muted-foreground">{p.name}:</span>
          <span className="font-mono font-medium text-foreground">
            {formatJuta(p.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

// ─── Period Selector ──────────────────────────────────────────────────────
function PeriodSelector() {
  const { data: periods = [] } = usePeriods();
  const { data: activePeriod } = useActivePeriod();
  const { selectedPeriodId, setSelectedPeriodId } = useAppStore();

  const currentId = selectedPeriodId ?? activePeriod?.id ?? "";

  return (
    <Select
      value={currentId}
      onValueChange={(val) =>
        setSelectedPeriodId(val === "__loading__" ? null : val || null)
      }
    >
      <SelectTrigger
        className="h-8 w-[180px] text-xs"
        data-ocid="dashboard.period_select"
      >
        <Calendar className="mr-1.5 size-3.5 text-muted-foreground" />
        <SelectValue placeholder="Pilih Periode" />
      </SelectTrigger>
      <SelectContent>
        {periods.length === 0 && (
          <SelectItem value="__loading__" disabled>
            Memuat periode...
          </SelectItem>
        )}
        {periods.map((p) => (
          <SelectItem key={p.id} value={p.id}>
            {p.name}
            {p.status === "Aktif" && (
              <span className="ml-1.5 text-[10px] text-primary">(Aktif)</span>
            )}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

// ─── Main Dashboard Component ─────────────────────────────────────────────
export default function DashboardPage() {
  const { data: dashboard, isLoading, error, refetch } = useDashboard();
  const { selectedPeriodId, companyName } = useAppStore();
  const { data: activePeriod } = useActivePeriod();
  const effectivePeriodId = selectedPeriodId ?? activePeriod?.id;

  // Drill-down report hooks driven by selectedPeriod
  const { data: neraca, isLoading: neracaLoading } =
    useNeraca(effectivePeriodId);
  const { data: labaRugi, isLoading: labaLoading } =
    useLaporanLabaRugi(effectivePeriodId);
  const { data: arusKas, isLoading: arusLoading } =
    useLaporanArusKas(effectivePeriodId);
  const { data: entries = [], isLoading: entriesLoading } =
    useJournalEntries(effectivePeriodId);

  const router = useRouter();

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <LoadingSpinner size="lg" label="Memuat ringkasan keuangan..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <ErrorMessage onRetry={() => refetch()} />
      </div>
    );
  }

  const d = dashboard ?? DEMO_SUMMARY;
  const recentEntries =
    entries.length > 0 ? entries.slice(0, 10) : d.recentEntries.slice(0, 10);
  const kasAkhir = arusKas?.kasAkhirPeriode ?? BigInt(0);

  // ── Neraca mini-card rows ──────────────────────────────────────────────────
  const neracaRows = neraca
    ? [
        { label: "Aset Lancar", amount: neraca.totalAsetLancar },
        { label: "Aset Tetap", amount: neraca.totalAsetTetap },
        { label: "Total Kewajiban", amount: neraca.totalKewajiban },
        { label: "Total Ekuitas", amount: neraca.totalEkuitas },
        { label: "Total Aset", amount: neraca.totalAset },
      ]
    : [
        { label: "Aset Lancar", amount: BigInt(1_200_000_000) },
        { label: "Aset Tetap", amount: BigInt(1_600_000_000) },
        { label: "Total Kewajiban", amount: d.totalKewajiban },
        { label: "Total Ekuitas", amount: d.totalEkuitas },
        { label: "Total Aset", amount: d.totalAset },
      ];

  // ── Laba Rugi mini-card rows ───────────────────────────────────────────────
  const labaRugiRows = labaRugi
    ? [
        { label: "Pendapatan", amount: labaRugi.totalPendapatan },
        { label: "Beban Pokok", amount: -labaRugi.totalBebanPokok },
        { label: "Laba Kotor", amount: labaRugi.labaKotor },
        { label: "Laba Bersih", amount: labaRugi.labaBersih },
      ]
    : [
        { label: "Pendapatan", amount: d.totalPendapatan },
        { label: "Beban Usaha", amount: -d.totalBeban },
        { label: "Laba Kotor", amount: d.totalPendapatan - d.totalBeban },
        { label: "Laba Bersih", amount: d.labaBersih },
      ];

  // ── Arus Kas mini-card rows ────────────────────────────────────────────────
  const arusKasRows = arusKas
    ? [
        { label: "Aktivitas Operasi", amount: arusKas.totalAktivitasOperasi },
        {
          label: "Aktivitas Investasi",
          amount: arusKas.totalAktivitasInvestasi,
        },
        {
          label: "Aktivitas Pendanaan",
          amount: arusKas.totalAktivitasPendanaan,
        },
        { label: "Kas Akhir Periode", amount: arusKas.kasAkhirPeriode },
      ]
    : [
        { label: "Aktivitas Operasi", amount: BigInt(200_000_000) },
        { label: "Aktivitas Investasi", amount: BigInt(-17_000_000) },
        { label: "Aktivitas Pendanaan", amount: BigInt(-30_000_000) },
        { label: "Kas Akhir Periode", amount: BigInt(870_000_000) },
      ];

  const displayPeriodName = d.activePeriodName || activePeriod?.name || "";
  const displayCompany = d.companyName || companyName;

  return (
    <div className="space-y-6 p-6" data-ocid="dashboard.page">
      {/* ── Header Row ── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-bold text-foreground">
            Ringkasan Laporan Keuangan
          </h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {displayPeriodName} &bull; {displayCompany}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <PeriodSelector />
          <Button
            size="sm"
            onClick={() => router.navigate({ to: "/jurnal" })}
            data-ocid="dashboard.new_journal_primary_button"
          >
            <Plus className="size-3.5" />
            Buat Jurnal Baru
          </Button>
        </div>
      </div>

      {/* ── 5 KPI Cards ── */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <StatCard
          title="Total Aset"
          amount={d.totalAset}
          icon={Scale}
          trend={5.85}
          delay={0}
          ocid="dashboard.kpi_total_aset"
        />
        <StatCard
          title="Total Kewajiban"
          amount={d.totalKewajiban}
          icon={FileText}
          delay={0.05}
          ocid="dashboard.kpi_total_kewajiban"
        />
        <StatCard
          title="Total Ekuitas"
          amount={d.totalEkuitas}
          icon={PiggyBank}
          trend={3.23}
          delay={0.1}
          ocid="dashboard.kpi_total_ekuitas"
        />
        <StatCard
          title="Laba Bersih"
          amount={d.labaBersih}
          icon={Wallet}
          colored
          trend={5.8}
          delay={0.15}
          ocid="dashboard.kpi_laba_bersih"
        />
        <StatCard
          title="Kas Akhir"
          amount={kasAkhir}
          icon={Banknote}
          delay={0.2}
          ocid="dashboard.kpi_kas_akhir"
        />
      </div>

      {/* ── 3 Mini Report Cards ── */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <MiniReportCard
          title="Neraca"
          rows={neracaRows}
          href="/laporan/neraca"
          linkLabel="Lihat Neraca"
          ocid="dashboard.neraca_link"
          delay={0.25}
          isLoading={neracaLoading}
        />
        <MiniReportCard
          title="Laba Rugi"
          rows={labaRugiRows}
          href="/laporan/laba-rugi"
          linkLabel="Lihat Laba Rugi"
          ocid="dashboard.laba_rugi_link"
          delay={0.3}
          isLoading={labaLoading}
        />
        <MiniReportCard
          title="Ringkasan Arus Kas"
          rows={arusKasRows}
          href="/laporan/arus-kas"
          linkLabel="Lihat Arus Kas"
          ocid="dashboard.arus_kas_link"
          delay={0.35}
          isLoading={arusLoading}
        />
      </div>

      {/* ── Bar Chart: Monthly Pendapatan vs Beban ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.4 }}
        className="rounded-xl border border-border bg-card"
        data-ocid="dashboard.chart_panel"
      >
        <div className="flex items-center gap-2 border-b border-border px-4 py-3">
          <BarChart3 className="size-4 text-muted-foreground" />
          <h3 className="font-display text-sm font-semibold">
            Pendapatan vs Beban — 12 Bulan Terakhir
          </h3>
        </div>
        <div className="p-4">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart
              data={DEMO_MONTHLY_DATA}
              margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
              barCategoryGap="30%"
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="oklch(0.28 0.015 200)"
                vertical={false}
              />
              <XAxis
                dataKey="bulan"
                tick={{ fontSize: 10, fill: "oklch(0.55 0.01 200)" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={formatJuta}
                tick={{ fontSize: 10, fill: "oklch(0.55 0.01 200)" }}
                axisLine={false}
                tickLine={false}
                width={48}
              />
              <Tooltip content={<ChartTooltipContent />} />
              <Legend
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
              />
              <Bar
                dataKey="pendapatan"
                name="Pendapatan"
                fill="oklch(0.65 0.18 180)"
                radius={[3, 3, 0, 0]}
              />
              <Bar
                dataKey="beban"
                name="Beban"
                fill="oklch(0.72 0.17 70)"
                radius={[3, 3, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* ── Recent Journal Entries Table ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.45 }}
        className="rounded-xl border border-border bg-card"
        data-ocid="dashboard.recent_journals"
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h3 className="font-display text-sm font-semibold">Jurnal Terbaru</h3>
          <Button
            size="sm"
            onClick={() => router.navigate({ to: "/jurnal" })}
            data-ocid="dashboard.new_journal_button"
          >
            <Plus className="size-3.5" />
            Buat Jurnal Baru
          </Button>
        </div>

        {/* Table header */}
        <div className="grid grid-cols-[1fr_1.2fr_2fr_1fr] border-b border-border bg-muted/30">
          {["Tanggal", "Referensi", "Keterangan", "Jumlah (IDR)"].map((h) => (
            <div
              key={h}
              className="px-4 py-2 text-[11px] font-medium text-muted-foreground"
            >
              {h}
            </div>
          ))}
        </div>

        {/* Loading state */}
        {entriesLoading && (
          <div
            className="flex items-center justify-center py-8"
            data-ocid="dashboard.recent_journals.loading_state"
          >
            <LoadingSpinner size="sm" label="Memuat jurnal..." />
          </div>
        )}

        {/* Empty state */}
        {!entriesLoading && recentEntries.length === 0 && (
          <div
            className="flex flex-col items-center gap-2 py-10 text-center"
            data-ocid="dashboard.recent_journals.empty_state"
          >
            <FileText className="size-8 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">
              Belum ada jurnal untuk periode ini
            </p>
            <Button
              size="sm"
              variant="outline"
              onClick={() => router.navigate({ to: "/jurnal" })}
            >
              Buat Jurnal Pertama
            </Button>
          </div>
        )}

        {/* Rows */}
        {!entriesLoading &&
          recentEntries.map((entry, i) => (
            <div
              key={entry.id}
              className="grid grid-cols-[1fr_1.2fr_2fr_1fr] border-b border-border/50 transition-smooth hover:bg-muted/20"
              data-ocid={`dashboard.recent_journals.item.${i + 1}`}
            >
              <div className="px-4 py-3 text-xs text-muted-foreground">
                {entry.date}
              </div>
              <div className="flex items-center gap-1.5 px-4 py-3">
                <span className="text-xs font-medium text-primary">
                  {entry.reference || entry.entryNumber}
                </span>
                <Badge
                  variant={
                    entry.status === "Terposting" ? "default" : "secondary"
                  }
                  className="h-4 px-1 text-[9px]"
                >
                  {entry.status}
                </Badge>
              </div>
              <div className="px-4 py-3 text-xs">{entry.description}</div>
              <div className="px-4 py-3">
                <CurrencyDisplay
                  amount={entry.totalDebit}
                  className="text-xs"
                />
              </div>
            </div>
          ))}

        <div className="border-t border-border px-4 py-2">
          <a
            href="/jurnal"
            className="flex items-center gap-1 text-[11px] text-primary hover:underline"
            data-ocid="dashboard.all_journals_link"
          >
            Lihat semua jurnal <ArrowRight className="size-3" />
          </a>
        </div>
      </motion.div>

      {/* ── Quick Stats Footer ── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35, delay: 0.5 }}
        className="grid grid-cols-3 gap-4"
      >
        <div
          className="rounded-lg border border-border bg-card/60 p-3 text-center"
          data-ocid="dashboard.akun_count"
        >
          <BookOpen className="mx-auto mb-1 size-4 text-muted-foreground" />
          <p className="font-display text-lg font-bold text-foreground">
            {d.jumlahAkun}
          </p>
          <p className="text-[10px] text-muted-foreground">Akun Aktif</p>
        </div>
        <div
          className="rounded-lg border border-border bg-card/60 p-3 text-center"
          data-ocid="dashboard.jurnal_draft_count"
        >
          <FileText className="mx-auto mb-1 size-4 text-accent" />
          <p className="font-display text-lg font-bold text-accent">
            {d.jumlahJurnalDraft}
          </p>
          <p className="text-[10px] text-muted-foreground">Jurnal Draft</p>
        </div>
        <div
          className="rounded-lg border border-border bg-card/60 p-3 text-center"
          data-ocid="dashboard.jurnal_posted_count"
        >
          <TrendingUp className="mx-auto mb-1 size-4 text-primary" />
          <p className="font-display text-lg font-bold text-primary">
            {d.jumlahJurnalPosted}
          </p>
          <p className="text-[10px] text-muted-foreground">Jurnal Terposting</p>
        </div>
      </motion.div>
    </div>
  );
}
