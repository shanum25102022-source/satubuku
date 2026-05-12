import type { backendInterface } from "../backend";
import {
  AccountLevel,
  AccountType,
  ArusKasCategory,
  JournalStatus,
  NormalBalance,
  PeriodType,
  UserRole,
} from "../backend";

const MOCK_PRINCIPAL = {
  toText: () => "aaaaa-aa",
  toUint8Array: () => new Uint8Array(0),
  isAnonymous: () => false,
  compareTo: () => 0,
} as any;

const MOCK_PERIOD_ID = BigInt(1);

const mockAccounts = [
  {
    id: BigInt(1),
    code: "1-1000",
    name: "Kas",
    accountType: AccountType.asetLancar,
    level: AccountLevel.detail,
    normalBalance: NormalBalance.debet,
    isActive: true,
    isSystemAccount: true,
    createdAt: BigInt(Date.now()) * BigInt(1_000_000),
    updatedAt: BigInt(Date.now()) * BigInt(1_000_000),
    parentId: undefined,
  },
  {
    id: BigInt(2),
    code: "1-1100",
    name: "Bank BCA",
    accountType: AccountType.asetLancar,
    level: AccountLevel.detail,
    normalBalance: NormalBalance.debet,
    isActive: true,
    isSystemAccount: false,
    createdAt: BigInt(Date.now()) * BigInt(1_000_000),
    updatedAt: BigInt(Date.now()) * BigInt(1_000_000),
    parentId: undefined,
  },
  {
    id: BigInt(3),
    code: "1-2000",
    name: "Piutang Usaha",
    accountType: AccountType.asetLancar,
    level: AccountLevel.detail,
    normalBalance: NormalBalance.debet,
    isActive: true,
    isSystemAccount: false,
    createdAt: BigInt(Date.now()) * BigInt(1_000_000),
    updatedAt: BigInt(Date.now()) * BigInt(1_000_000),
    parentId: undefined,
  },
  {
    id: BigInt(4),
    code: "2-1000",
    name: "Utang Usaha",
    accountType: AccountType.kewajibanJangkaPendek,
    level: AccountLevel.detail,
    normalBalance: NormalBalance.kredit,
    isActive: true,
    isSystemAccount: false,
    createdAt: BigInt(Date.now()) * BigInt(1_000_000),
    updatedAt: BigInt(Date.now()) * BigInt(1_000_000),
    parentId: undefined,
  },
  {
    id: BigInt(5),
    code: "4-1000",
    name: "Pendapatan Jasa",
    accountType: AccountType.pendapatan,
    level: AccountLevel.detail,
    normalBalance: NormalBalance.kredit,
    isActive: true,
    isSystemAccount: false,
    createdAt: BigInt(Date.now()) * BigInt(1_000_000),
    updatedAt: BigInt(Date.now()) * BigInt(1_000_000),
    parentId: undefined,
  },
  {
    id: BigInt(6),
    code: "5-1000",
    name: "Beban Gaji",
    accountType: AccountType.beban,
    level: AccountLevel.detail,
    normalBalance: NormalBalance.debet,
    isActive: true,
    isSystemAccount: false,
    createdAt: BigInt(Date.now()) * BigInt(1_000_000),
    updatedAt: BigInt(Date.now()) * BigInt(1_000_000),
    parentId: undefined,
  },
];

const mockPeriod = {
  id: MOCK_PERIOD_ID,
  name: "Januari 2026",
  year: BigInt(2026),
  month: BigInt(1),
  quarter: undefined,
  periodType: PeriodType.monthly,
  startDate: BigInt(1735689600) * BigInt(1_000_000_000),
  endDate: BigInt(1738367999) * BigInt(1_000_000_000),
  isClosed: false,
  isLocked: false,
  createdAt: BigInt(Date.now()) * BigInt(1_000_000),
  updatedAt: BigInt(Date.now()) * BigInt(1_000_000),
};

const mockJournals = [
  {
    id: BigInt(1),
    reference: "JU-2026-001",
    description: "Penerimaan kas dari penjualan jasa",
    date: BigInt(1736121600) * BigInt(1_000_000_000),
    periodId: MOCK_PERIOD_ID,
    status: JournalStatus.posted,
    totalDebet: BigInt(5_000_000),
    totalKredit: BigInt(5_000_000),
    createdAt: BigInt(Date.now()) * BigInt(1_000_000),
    createdBy: MOCK_PRINCIPAL,
  },
  {
    id: BigInt(2),
    reference: "JU-2026-002",
    description: "Pembayaran beban gaji karyawan",
    date: BigInt(1736208000) * BigInt(1_000_000_000),
    periodId: MOCK_PERIOD_ID,
    status: JournalStatus.posted,
    totalDebet: BigInt(3_500_000),
    totalKredit: BigInt(3_500_000),
    createdAt: BigInt(Date.now()) * BigInt(1_000_000),
    createdBy: MOCK_PRINCIPAL,
  },
  {
    id: BigInt(3),
    reference: "JU-2026-003",
    description: "Pembelian peralatan kantor",
    date: BigInt(1736294400) * BigInt(1_000_000_000),
    periodId: MOCK_PERIOD_ID,
    status: JournalStatus.draft,
    totalDebet: BigInt(2_000_000),
    totalKredit: BigInt(2_000_000),
    createdAt: BigInt(Date.now()) * BigInt(1_000_000),
    createdBy: MOCK_PRINCIPAL,
  },
];

export const mockBackend: backendInterface = {
  _initializeAccessControl: async () => undefined,

  assignCallerUserRole: async (_user, _role) => undefined,

  closePeriod: async (_id) => true,

  createAccount: async (input) => ({
    id: BigInt(99),
    code: input.code,
    name: input.name,
    accountType: input.accountType,
    level: input.level,
    normalBalance: input.normalBalance,
    isActive: true,
    isSystemAccount: false,
    createdAt: BigInt(Date.now()) * BigInt(1_000_000),
    updatedAt: BigInt(Date.now()) * BigInt(1_000_000),
    parentId: input.parentId,
  }),

  createJournalEntry: async (_input) => ({
    __kind__: "ok",
    ok: {
      id: BigInt(99),
      reference: "JU-2026-099",
      description: _input.description,
      date: _input.date,
      periodId: _input.periodId,
      status: JournalStatus.draft,
      totalDebet: BigInt(0),
      totalKredit: BigInt(0),
      createdAt: BigInt(Date.now()) * BigInt(1_000_000),
      createdBy: MOCK_PRINCIPAL,
    },
  }),

  createPeriod: async (input) => ({
    id: BigInt(99),
    name: input.name,
    year: input.year,
    month: input.month,
    quarter: input.quarter,
    periodType: input.periodType,
    startDate: input.startDate,
    endDate: input.endDate,
    isClosed: false,
    isLocked: false,
    createdAt: BigInt(Date.now()) * BigInt(1_000_000),
    updatedAt: BigInt(Date.now()) * BigInt(1_000_000),
  }),

  deactivateAccount: async (_id) => true,

  deleteAccount: async (_id) => true,

  getAccount: async (id) => mockAccounts.find((a) => a.id === id) ?? null,

  getAccountByCode: async (code) =>
    mockAccounts.find((a) => a.code === code) ?? null,

  getActivePeriod: async () => mockPeriod,

  getCallerUserRole: async () => UserRole.admin,

  getCatatan: async (_periodId) => ({
    companyName: "Perusahaan Saya",
    reportingCurrency: "IDR",
    periodId: MOCK_PERIOD_ID,
    generatedAt: BigInt(Date.now()) * BigInt(1_000_000),
    sections: [
      {
        sectionNumber: BigInt(1),
        title: "Gambaran Umum Entitas",
        content:
          "Perusahaan Saya adalah entitas yang bergerak di bidang jasa konsultansi teknologi informasi yang didirikan berdasarkan hukum Republik Indonesia.",
      },
      {
        sectionNumber: BigInt(2),
        title: "Dasar Penyusunan Laporan Keuangan",
        content:
          "Laporan keuangan disusun berdasarkan Standar Akuntansi Keuangan Entitas Privat (SAK EP) yang diterbitkan oleh Ikatan Akuntan Indonesia (IAI).",
      },
      {
        sectionNumber: BigInt(3),
        title: "Ikhtisar Kebijakan Akuntansi Signifikan",
        content:
          "Laporan keuangan disajikan dalam mata uang Rupiah (IDR). Pengakuan pendapatan menggunakan metode akrual sesuai PSAK 23.",
      },
    ],
  }),

  getCompanyName: async () => "Perusahaan Saya",

  getDashboardSummary: async (_periodId) => ({
    periodId: MOCK_PERIOD_ID,
    totalAset: BigInt(150_000_000),
    totalKewajiban: BigInt(45_000_000),
    totalEkuitas: BigInt(105_000_000),
    kasAkhir: BigInt(25_000_000),
    totalPendapatan: BigInt(35_000_000),
    totalBeban: BigInt(18_500_000),
    labaRugiBersih: BigInt(16_500_000),
  }),

  getJournalEntry: async (id) => {
    const j = mockJournals.find((j) => j.id === id);
    if (!j) return null;
    return {
      ...j,
      updatedAt: BigInt(Date.now()) * BigInt(1_000_000),
      lines: [
        {
          id: BigInt(1),
          journalId: j.id,
          accountId: BigInt(1),
          description: "Kas diterima",
          debet: j.totalDebet,
          kredit: BigInt(0),
        },
        {
          id: BigInt(2),
          journalId: j.id,
          accountId: BigInt(5),
          description: "Pendapatan jasa",
          debet: BigInt(0),
          kredit: j.totalKredit,
        },
      ],
    };
  },

  getLaporanArusKas: async (_periodId) => ({
    periodId: MOCK_PERIOD_ID,
    generatedAt: BigInt(Date.now()) * BigInt(1_000_000),
    saldoAwalKas: BigInt(10_000_000),
    saldoAkhirKas: BigInt(25_000_000),
    totalNetArusKas: BigInt(15_000_000),
    netOperasi: BigInt(16_500_000),
    netInvestasi: BigInt(-2_000_000),
    netPendanaan: BigInt(500_000),
    operasi: [
      {
        category: ArusKasCategory.operasi,
        description: "Penerimaan dari pelanggan",
        amount: BigInt(35_000_000),
        isSummary: false,
      },
      {
        category: ArusKasCategory.operasi,
        description: "Pembayaran kepada pemasok dan karyawan",
        amount: BigInt(-18_500_000),
        isSummary: false,
      },
      {
        category: ArusKasCategory.operasi,
        description: "Arus kas bersih dari aktivitas operasi",
        amount: BigInt(16_500_000),
        isSummary: true,
      },
    ],
    investasi: [
      {
        category: ArusKasCategory.investasi,
        description: "Pembelian peralatan",
        amount: BigInt(-2_000_000),
        isSummary: false,
      },
      {
        category: ArusKasCategory.investasi,
        description: "Arus kas bersih dari aktivitas investasi",
        amount: BigInt(-2_000_000),
        isSummary: true,
      },
    ],
    pendanaan: [
      {
        category: ArusKasCategory.pendanaan,
        description: "Penerimaan pinjaman",
        amount: BigInt(500_000),
        isSummary: false,
      },
      {
        category: ArusKasCategory.pendanaan,
        description: "Arus kas bersih dari aktivitas pendanaan",
        amount: BigInt(500_000),
        isSummary: true,
      },
    ],
  }),

  getLaporanLabaRugi: async (_periodId, _priorPeriodId) => ({
    periodId: MOCK_PERIOD_ID,
    priorPeriodId: undefined,
    generatedAt: BigInt(Date.now()) * BigInt(1_000_000),
    totalPendapatan: BigInt(35_000_000),
    totalBeban: BigInt(18_500_000),
    labaRugiBersih: BigInt(16_500_000),
    pendapatan: [
      {
        code: "4-1000",
        name: "Pendapatan Jasa",
        currentPeriod: BigInt(35_000_000),
        priorPeriod: BigInt(28_000_000),
        isSummary: false,
        indentLevel: BigInt(1),
      },
      {
        code: "",
        name: "Total Pendapatan",
        currentPeriod: BigInt(35_000_000),
        priorPeriod: BigInt(28_000_000),
        isSummary: true,
        indentLevel: BigInt(0),
      },
    ],
    beban: [
      {
        code: "5-1000",
        name: "Beban Gaji",
        currentPeriod: BigInt(12_000_000),
        priorPeriod: BigInt(10_000_000),
        isSummary: false,
        indentLevel: BigInt(1),
      },
      {
        code: "5-2000",
        name: "Beban Operasional",
        currentPeriod: BigInt(6_500_000),
        priorPeriod: BigInt(5_000_000),
        isSummary: false,
        indentLevel: BigInt(1),
      },
      {
        code: "",
        name: "Total Beban",
        currentPeriod: BigInt(18_500_000),
        priorPeriod: BigInt(15_000_000),
        isSummary: true,
        indentLevel: BigInt(0),
      },
    ],
  }),

  getNeracaReport: async (_periodId, _priorPeriodId) => ({
    periodId: MOCK_PERIOD_ID,
    priorPeriodId: undefined,
    generatedAt: BigInt(Date.now()) * BigInt(1_000_000),
    totalAset: BigInt(150_000_000),
    totalKewajibanDanEkuitas: BigInt(150_000_000),
    aset: [
      {
        code: "1-1000",
        name: "Kas",
        currentPeriod: BigInt(25_000_000),
        priorPeriod: BigInt(20_000_000),
        isSummary: false,
        indentLevel: BigInt(1),
      },
      {
        code: "1-1100",
        name: "Bank BCA",
        currentPeriod: BigInt(75_000_000),
        priorPeriod: BigInt(60_000_000),
        isSummary: false,
        indentLevel: BigInt(1),
      },
      {
        code: "1-2000",
        name: "Piutang Usaha",
        currentPeriod: BigInt(30_000_000),
        priorPeriod: BigInt(25_000_000),
        isSummary: false,
        indentLevel: BigInt(1),
      },
      {
        code: "1-3000",
        name: "Aset Tetap",
        currentPeriod: BigInt(20_000_000),
        priorPeriod: BigInt(18_000_000),
        isSummary: false,
        indentLevel: BigInt(1),
      },
      {
        code: "",
        name: "Total Aset",
        currentPeriod: BigInt(150_000_000),
        priorPeriod: BigInt(123_000_000),
        isSummary: true,
        indentLevel: BigInt(0),
      },
    ],
    kewajiban: [
      {
        code: "2-1000",
        name: "Utang Usaha",
        currentPeriod: BigInt(25_000_000),
        priorPeriod: BigInt(20_000_000),
        isSummary: false,
        indentLevel: BigInt(1),
      },
      {
        code: "2-2000",
        name: "Utang Pajak",
        currentPeriod: BigInt(20_000_000),
        priorPeriod: BigInt(15_000_000),
        isSummary: false,
        indentLevel: BigInt(1),
      },
      {
        code: "",
        name: "Total Kewajiban",
        currentPeriod: BigInt(45_000_000),
        priorPeriod: BigInt(35_000_000),
        isSummary: true,
        indentLevel: BigInt(0),
      },
    ],
    ekuitas: [
      {
        code: "3-1000",
        name: "Modal Disetor",
        currentPeriod: BigInt(88_500_000),
        priorPeriod: BigInt(70_000_000),
        isSummary: false,
        indentLevel: BigInt(1),
      },
      {
        code: "3-2000",
        name: "Laba Ditahan",
        currentPeriod: BigInt(16_500_000),
        priorPeriod: BigInt(18_000_000),
        isSummary: false,
        indentLevel: BigInt(1),
      },
      {
        code: "",
        name: "Total Ekuitas",
        currentPeriod: BigInt(105_000_000),
        priorPeriod: BigInt(88_000_000),
        isSummary: true,
        indentLevel: BigInt(0),
      },
    ],
  }),

  getPeriod: async (_id) => mockPeriod,

  getTrialBalance: async (_periodId) => [
    {
      accountId: BigInt(1),
      accountCode: "1-1000",
      accountName: "Kas",
      accountType: AccountType.asetLancar,
      debet: BigInt(25_000_000),
      kredit: BigInt(0),
      balance: BigInt(25_000_000),
    },
    {
      accountId: BigInt(2),
      accountCode: "1-1100",
      accountName: "Bank BCA",
      accountType: AccountType.asetLancar,
      debet: BigInt(75_000_000),
      kredit: BigInt(0),
      balance: BigInt(75_000_000),
    },
    {
      accountId: BigInt(5),
      accountCode: "4-1000",
      accountName: "Pendapatan Jasa",
      accountType: AccountType.pendapatan,
      debet: BigInt(0),
      kredit: BigInt(35_000_000),
      balance: BigInt(35_000_000),
    },
    {
      accountId: BigInt(6),
      accountCode: "5-1000",
      accountName: "Beban Gaji",
      accountType: AccountType.beban,
      debet: BigInt(12_000_000),
      kredit: BigInt(0),
      balance: BigInt(12_000_000),
    },
  ],

  isCallerAdmin: async () => true,

  listAccounts: async () => mockAccounts,

  listJournalEntries: async () => mockJournals,

  listPeriods: async () => [mockPeriod],

  lockPeriod: async (_id) => true,

  postJournalEntry: async (_id) => ({ __kind__: "ok", ok: null }),

  reopenPeriod: async (_id) => true,

  setCompanyName: async (_name) => undefined,

  unlockPeriod: async (_id) => true,

  updateAccount: async (id, input) => ({
    id,
    code: input.code,
    name: input.name,
    accountType: input.accountType,
    level: input.level,
    normalBalance: input.normalBalance,
    isActive: true,
    isSystemAccount: false,
    createdAt: BigInt(Date.now()) * BigInt(1_000_000),
    updatedAt: BigInt(Date.now()) * BigInt(1_000_000),
    parentId: input.parentId,
  }),
};
