// Financial Report types — PSAK 201 compliant
module {
  // Account balance at period end
  public type AccountBalance = {
    accountId : Nat;
    accountCode : Text;
    accountName : Text;
    accountType : Text; // stringified for display
    debet : Int;
    kredit : Int;
    balance : Int; // net balance per normal balance rule
  };

  // Neraca (Statement of Financial Position)
  public type NeracaRow = {
    code : Text;
    name : Text;
    currentPeriod : Int;
    priorPeriod : Int;    // prior year comparative
    indentLevel : Nat;    // for tree display
    isSummary : Bool;
  };

  public type Neraca = {
    periodId : Nat;
    priorPeriodId : ?Nat;
    aset : [NeracaRow];
    kewajiban : [NeracaRow];
    ekuitas : [NeracaRow];
    totalAset : Int;
    totalKewajibanDanEkuitas : Int;
    generatedAt : Int;
  };

  // Laba Rugi (Income Statement)
  public type LabaRugiRow = {
    code : Text;
    name : Text;
    currentPeriod : Int;
    priorPeriod : Int;
    indentLevel : Nat;
    isSummary : Bool;
  };

  public type LabaRugi = {
    periodId : Nat;
    priorPeriodId : ?Nat;
    pendapatan : [LabaRugiRow];
    beban : [LabaRugiRow];
    totalPendapatan : Int;
    totalBeban : Int;
    labaRugiBersih : Int; // net income / loss
    generatedAt : Int;
  };

  // Laporan Arus Kas (Cash Flow Statement)
  public type ArusKasCategory = {
    #operasi;    // Operating activities
    #investasi;  // Investing activities
    #pendanaan;  // Financing activities
  };

  public type ArusKasRow = {
    description : Text;
    category : ArusKasCategory;
    amount : Int;
    isSummary : Bool;
  };

  public type LaporanArusKas = {
    periodId : Nat;
    operasi : [ArusKasRow];
    investasi : [ArusKasRow];
    pendanaan : [ArusKasRow];
    netOperasi : Int;
    netInvestasi : Int;
    netPendanaan : Int;
    totalNetArusKas : Int;
    saldoAwalKas : Int;
    saldoAkhirKas : Int;
    generatedAt : Int;
  };

  // Catatan atas Laporan Keuangan (CaLK)
  public type CaLKSection = {
    sectionNumber : Nat;
    title : Text;
    content : Text; // auto-populated narrative
  };

  public type CaLK = {
    periodId : Nat;
    companyName : Text;
    reportingCurrency : Text; // "IDR"
    sections : [CaLKSection];
    generatedAt : Int;
  };

  // Dashboard summary
  public type DashboardSummary = {
    periodId : Nat;
    totalAset : Int;
    totalKewajiban : Int;
    totalEkuitas : Int;
    totalPendapatan : Int;
    totalBeban : Int;
    labaRugiBersih : Int;
    kasAkhir : Int;
  };
};
