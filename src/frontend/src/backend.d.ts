import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface AccountBalance {
    balance: bigint;
    accountId: bigint;
    accountCode: string;
    accountName: string;
    accountType: string;
    kredit: bigint;
    debet: bigint;
}
export interface JournalLineInput {
    accountId: bigint;
    description: string;
    kredit: bigint;
    debet: bigint;
}
export interface JournalSummary {
    id: bigint;
    status: JournalStatus;
    date: bigint;
    createdAt: bigint;
    createdBy: Principal;
    reference: string;
    description: string;
    totalKredit: bigint;
    periodId: bigint;
    totalDebet: bigint;
}
export interface Neraca {
    kewajiban: Array<NeracaRow>;
    aset: Array<NeracaRow>;
    generatedAt: bigint;
    totalAset: bigint;
    totalKewajibanDanEkuitas: bigint;
    priorPeriodId?: bigint;
    periodId: bigint;
    ekuitas: Array<NeracaRow>;
}
export interface LabaRugiRow {
    currentPeriod: bigint;
    code: string;
    priorPeriod: bigint;
    name: string;
    isSummary: boolean;
    indentLevel: bigint;
}
export interface JournalLine {
    id: bigint;
    accountId: bigint;
    journalId: bigint;
    description: string;
    kredit: bigint;
    debet: bigint;
}
export interface PeriodView {
    id: bigint;
    month: bigint;
    periodType: PeriodType;
    endDate: bigint;
    quarter?: bigint;
    name: string;
    createdAt: bigint;
    year: bigint;
    isClosed: boolean;
    updatedAt: bigint;
    isLocked: boolean;
    startDate: bigint;
}
export interface JournalEntryView {
    id: bigint;
    status: JournalStatus;
    date: bigint;
    createdAt: bigint;
    createdBy: Principal;
    reference: string;
    description: string;
    lines: Array<JournalLine>;
    updatedAt: bigint;
    periodId: bigint;
}
export interface DashboardSummary {
    kasAkhir: bigint;
    totalAset: bigint;
    totalPendapatan: bigint;
    labaRugiBersih: bigint;
    totalEkuitas: bigint;
    totalBeban: bigint;
    periodId: bigint;
    totalKewajiban: bigint;
}
export interface AccountView {
    id: bigint;
    code: string;
    isSystemAccount: boolean;
    name: string;
    createdAt: bigint;
    isActive: boolean;
    level: AccountLevel;
    updatedAt: bigint;
    accountType: AccountType;
    normalBalance: NormalBalance;
    parentId?: bigint;
}
export interface PeriodInput {
    month: bigint;
    periodType: PeriodType;
    endDate: bigint;
    quarter?: bigint;
    name: string;
    year: bigint;
    startDate: bigint;
}
export interface CaLKSection {
    title: string;
    content: string;
    sectionNumber: bigint;
}
export interface LaporanArusKas {
    netInvestasi: bigint;
    investasi: Array<ArusKasRow>;
    operasi: Array<ArusKasRow>;
    generatedAt: bigint;
    totalNetArusKas: bigint;
    saldoAkhirKas: bigint;
    netPendanaan: bigint;
    periodId: bigint;
    netOperasi: bigint;
    pendanaan: Array<ArusKasRow>;
    saldoAwalKas: bigint;
}
export interface ArusKasRow {
    description: string;
    isSummary: boolean;
    category: ArusKasCategory;
    amount: bigint;
}
export interface AccountInput {
    code: string;
    name: string;
    level: AccountLevel;
    accountType: AccountType;
    normalBalance: NormalBalance;
    parentId?: bigint;
}
export interface NeracaRow {
    currentPeriod: bigint;
    code: string;
    priorPeriod: bigint;
    name: string;
    isSummary: boolean;
    indentLevel: bigint;
}
export interface JournalEntryInput {
    date: bigint;
    reference: string;
    description: string;
    lines: Array<JournalLineInput>;
    periodId: bigint;
}
export interface CaLK {
    reportingCurrency: string;
    generatedAt: bigint;
    companyName: string;
    sections: Array<CaLKSection>;
    periodId: bigint;
}
export interface LabaRugi {
    generatedAt: bigint;
    totalPendapatan: bigint;
    labaRugiBersih: bigint;
    priorPeriodId?: bigint;
    beban: Array<LabaRugiRow>;
    pendapatan: Array<LabaRugiRow>;
    totalBeban: bigint;
    periodId: bigint;
}
export enum AccountLevel {
    detail = "detail",
    header = "header"
}
export enum AccountType {
    kewajiban = "kewajiban",
    aset = "aset",
    asetTidakLancar = "asetTidakLancar",
    kewajibanJangkaPanjang = "kewajibanJangkaPanjang",
    asetLancar = "asetLancar",
    kewajibanJangkaPendek = "kewajibanJangkaPendek",
    beban = "beban",
    pendapatan = "pendapatan",
    ekuitas = "ekuitas"
}
export enum ArusKasCategory {
    investasi = "investasi",
    operasi = "operasi",
    pendanaan = "pendanaan"
}
export enum JournalStatus {
    reversed = "reversed",
    draft = "draft",
    posted = "posted"
}
export enum NormalBalance {
    kredit = "kredit",
    debet = "debet"
}
export enum PeriodType {
    annual = "annual",
    quarterly = "quarterly",
    monthly = "monthly"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    closePeriod(id: bigint): Promise<boolean>;
    createAccount(input: AccountInput): Promise<AccountView>;
    createJournalEntry(input: JournalEntryInput): Promise<{
        __kind__: "ok";
        ok: JournalSummary;
    } | {
        __kind__: "err";
        err: string;
    }>;
    createPeriod(input: PeriodInput): Promise<PeriodView>;
    deactivateAccount(id: bigint): Promise<boolean>;
    deleteAccount(id: bigint): Promise<boolean>;
    getAccount(id: bigint): Promise<AccountView | null>;
    getAccountByCode(code: string): Promise<AccountView | null>;
    getActivePeriod(): Promise<PeriodView | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCatatan(periodId: bigint): Promise<CaLK>;
    getCompanyName(): Promise<string>;
    getDashboardSummary(periodId: bigint): Promise<DashboardSummary>;
    getJournalEntry(id: bigint): Promise<JournalEntryView | null>;
    getLaporanArusKas(periodId: bigint): Promise<LaporanArusKas>;
    getLaporanLabaRugi(periodId: bigint, priorPeriodId: bigint | null): Promise<LabaRugi>;
    getNeracaReport(periodId: bigint, priorPeriodId: bigint | null): Promise<Neraca>;
    getPeriod(id: bigint): Promise<PeriodView | null>;
    getTrialBalance(periodId: bigint): Promise<Array<AccountBalance>>;
    isCallerAdmin(): Promise<boolean>;
    listAccounts(): Promise<Array<AccountView>>;
    listJournalEntries(filterPeriodId: bigint | null, filterAccountId: bigint | null, filterStatus: JournalStatus | null, fromDate: bigint | null, toDate: bigint | null): Promise<Array<JournalSummary>>;
    listPeriods(): Promise<Array<PeriodView>>;
    lockPeriod(id: bigint): Promise<boolean>;
    postJournalEntry(id: bigint): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    reopenPeriod(id: bigint): Promise<boolean>;
    setCompanyName(name: string): Promise<void>;
    unlockPeriod(id: bigint): Promise<boolean>;
    updateAccount(id: bigint, input: AccountInput): Promise<AccountView | null>;
}
