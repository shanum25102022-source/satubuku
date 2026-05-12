// ─── Shared Types matching backend contracts ──────────────────────────────

export type AccountType =
  | "Aset"
  | "Kewajiban"
  | "Ekuitas"
  | "Pendapatan"
  | "Beban";
export type AccountNormalBalance = "Debet" | "Kredit";
export type PeriodStatus = "Aktif" | "Tertutup" | "Terkunci";
export type JournalStatus = "Draft" | "Terposting";

export interface Account {
  id: string;
  code: string;
  name: string;
  accountType: AccountType;
  normalBalance: AccountNormalBalance;
  description: string;
  isActive: boolean;
  parentId: string | null;
  balance: bigint;
}

export interface JournalLine {
  accountId: string;
  accountCode: string;
  accountName: string;
  description: string;
  debit: bigint;
  credit: bigint;
}

export interface JournalEntryView {
  id: string;
  entryNumber: string;
  date: string;
  description: string;
  reference: string;
  status: JournalStatus;
  lines: JournalLine[];
  totalDebit: bigint;
  totalCredit: bigint;
  createdAt: bigint;
  periodId: string;
}

export interface Period {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  status: PeriodStatus;
  year: number;
  month: number;
}

export interface NeracaLine {
  accountCode: string;
  accountName: string;
  amount: bigint;
}

export interface Neraca {
  periodId: string;
  periodName: string;
  asetLancar: NeracaLine[];
  asetTetap: NeracaLine[];
  totalAsetLancar: bigint;
  totalAsetTetap: bigint;
  totalAset: bigint;
  kewajibanLancar: NeracaLine[];
  kewajibanJangkaPanjang: NeracaLine[];
  totalKewajibanLancar: bigint;
  totalKewajibanJangkaPanjang: bigint;
  totalKewajiban: bigint;
  ekuitas: NeracaLine[];
  totalEkuitas: bigint;
  totalKewajibanDanEkuitas: bigint;
}

export interface LabaRugiLine {
  accountCode: string;
  accountName: string;
  amount: bigint;
}

export interface LabaRugi {
  periodId: string;
  periodName: string;
  pendapatan: LabaRugiLine[];
  totalPendapatan: bigint;
  bebanPokok: LabaRugiLine[];
  totalBebanPokok: bigint;
  labaKotor: bigint;
  bebanOperasional: LabaRugiLine[];
  totalBebanOperasional: bigint;
  labaBersih: bigint;
}

export interface ArusKasItem {
  description: string;
  amount: bigint;
}

export interface LaporanArusKas {
  periodId: string;
  periodName: string;
  aktivitasOperasi: ArusKasItem[];
  totalAktivitasOperasi: bigint;
  aktivitasInvestasi: ArusKasItem[];
  totalAktivitasInvestasi: bigint;
  aktivitasPendanaan: ArusKasItem[];
  totalAktivitasPendanaan: bigint;
  kasAwalPeriode: bigint;
  kasAkhirPeriode: bigint;
  kenaikanPenurunanKas: bigint;
}

export interface CatatanItem {
  nomor: string;
  judul: string;
  isi: string;
}

export interface CaLK {
  periodId: string;
  periodName: string;
  companyName: string;
  catatan: CatatanItem[];
}

export interface TrialBalanceLine {
  accountCode: string;
  accountName: string;
  accountType: AccountType;
  debit: bigint;
  credit: bigint;
}

export interface TrialBalance {
  periodId: string;
  periodName: string;
  lines: TrialBalanceLine[];
  totalDebit: bigint;
  totalCredit: bigint;
}

export interface DashboardSummary {
  companyName: string;
  activePeriodName: string;
  totalAset: bigint;
  totalKewajiban: bigint;
  totalEkuitas: bigint;
  totalPendapatan: bigint;
  totalBeban: bigint;
  labaBersih: bigint;
  jumlahAkun: number;
  jumlahJurnalDraft: number;
  jumlahJurnalPosted: number;
  recentEntries: JournalEntryView[];
}

// ─── Store types ───────────────────────────────────────────────────────────
export type UserRole = "Owner" | "Accountant" | "Viewer";
