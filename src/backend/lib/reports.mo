// Financial report generation — PSAK 201 compliant
import List "mo:core/List";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Types "../types/reports";
import AccountTypes "../types/accounts";
import JournalTypes "../types/journal";
import PeriodTypes "../types/periods";
import JournalLib "../lib/journal";

module {
  public type AccountMap = Map.Map<Nat, AccountTypes.Account>;
  public type JournalMap = Map.Map<Nat, JournalTypes.JournalEntry>;
  public type PeriodMap = Map.Map<Nat, PeriodTypes.Period>;

  // Compute net balance for an account given its normal balance convention
  func netBalance(totalDebet : Int, totalKredit : Int, normalBalance : AccountTypes.NormalBalance) : Int {
    switch (normalBalance) {
      case (#debet)  { totalDebet - totalKredit };
      case (#kredit) { totalKredit - totalDebet };
    };
  };

  // Check if an account is a cash/bank account (used for Arus Kas)
  func isCashAccount(acc : AccountTypes.Account) : Bool {
    acc.code == "1-1001" or acc.code == "1-1002" or acc.code == "1-1003";
  };

  // Compute trial balance across all accounts for a period
  public func computeTrialBalance(
    accounts : AccountMap,
    journal : JournalMap,
    periodId : Nat,
  ) : [Types.AccountBalance] {
    let result = List.empty<Types.AccountBalance>();
    for ((_, acc) in accounts.entries()) {
      if (acc.level == #detail) {
        let bal = JournalLib.computeBalance(journal, acc.id, periodId);
        if (bal.debet != 0 or bal.kredit != 0) {
          result.add({
            accountId = acc.id;
            accountCode = acc.code;
            accountName = acc.name;
            accountType = debug_show(acc.accountType);
            debet = bal.debet;
            kredit = bal.kredit;
            balance = netBalance(bal.debet, bal.kredit, acc.normalBalance);
          });
        };
      };
    };
    result.toArray();
  };

  // Helper: sum balances for accounts matching a filter
  func sumForType(
    accounts : AccountMap,
    journal : JournalMap,
    periodId : Nat,
    predicate : (AccountTypes.AccountType) -> Bool,
  ) : Int {
    var total : Int = 0;
    for ((_, acc) in accounts.entries()) {
      if (acc.level == #detail and predicate(acc.accountType)) {
        let bal = JournalLib.computeBalance(journal, acc.id, periodId);
        total += netBalance(bal.debet, bal.kredit, acc.normalBalance);
      };
    };
    total;
  };

  // Helper: build NeracaRows for a specific account type filter
  func buildNeracaRows(
    accounts : AccountMap,
    journal : JournalMap,
    periodId : Nat,
    priorPeriodId : ?Nat,
    predicate : (AccountTypes.AccountType) -> Bool,
  ) : [Types.NeracaRow] {
    let result = List.empty<Types.NeracaRow>();
    for ((_, acc) in accounts.entries()) {
      if (predicate(acc.accountType)) {
        let curBal = JournalLib.computeBalance(journal, acc.id, periodId);
        let priorBal = switch (priorPeriodId) {
          case (?pid) { JournalLib.computeBalance(journal, acc.id, pid) };
          case null { { debet = 0; kredit = 0; net = 0 } };
        };
        let curAmt = netBalance(curBal.debet, curBal.kredit, acc.normalBalance);
        let priorAmt = netBalance(priorBal.debet, priorBal.kredit, acc.normalBalance);
        let indent : Nat = switch (acc.level) { case (#header) { 0 }; case (#detail) { 1 } };
        result.add({
          code = acc.code;
          name = acc.name;
          currentPeriod = curAmt;
          priorPeriod = priorAmt;
          indentLevel = indent;
          isSummary = acc.level == #header;
        });
      };
    };
    result.toArray();
  };

  // Generate Neraca (Statement of Financial Position)
  public func generateNeraca(
    accounts : AccountMap,
    journal : JournalMap,
    periods : PeriodMap,
    periodId : Nat,
    priorPeriodId : ?Nat,
  ) : Types.Neraca {
    let isAset = func(t : AccountTypes.AccountType) : Bool {
      switch (t) { case (#aset or #asetLancar or #asetTidakLancar) { true }; case _ { false } };
    };
    let isKewajiban = func(t : AccountTypes.AccountType) : Bool {
      switch (t) { case (#kewajiban or #kewajibanJangkaPendek or #kewajibanJangkaPanjang) { true }; case _ { false } };
    };
    let isEkuitas = func(t : AccountTypes.AccountType) : Bool {
      t == #ekuitas;
    };

    let asetRows = buildNeracaRows(accounts, journal, periodId, priorPeriodId, isAset);
    let kewajibanRows = buildNeracaRows(accounts, journal, periodId, priorPeriodId, isKewajiban);
    let ekuitasRows = buildNeracaRows(accounts, journal, periodId, priorPeriodId, isEkuitas);

    let totalAset = sumForType(accounts, journal, periodId, isAset);
    let totalKewajiban = sumForType(accounts, journal, periodId, isKewajiban);
    let totalEkuitas = sumForType(accounts, journal, periodId, isEkuitas);

    {
      periodId;
      priorPeriodId;
      aset = asetRows;
      kewajiban = kewajibanRows;
      ekuitas = ekuitasRows;
      totalAset;
      totalKewajibanDanEkuitas = totalKewajiban + totalEkuitas;
      generatedAt = Time.now();
    };
  };

  // Generate Laba Rugi (Income Statement)
  public func generateLabaRugi(
    accounts : AccountMap,
    journal : JournalMap,
    periods : PeriodMap,
    periodId : Nat,
    priorPeriodId : ?Nat,
  ) : Types.LabaRugi {
    let isPendapatan = func(t : AccountTypes.AccountType) : Bool { t == #pendapatan };
    let isBeban = func(t : AccountTypes.AccountType) : Bool { t == #beban };

    let pendRows = buildNeracaRows(accounts, journal, periodId, priorPeriodId, isPendapatan);
    let bebanRows = buildNeracaRows(accounts, journal, periodId, priorPeriodId, isBeban);

    let totalPendapatan = sumForType(accounts, journal, periodId, isPendapatan);
    let totalBeban = sumForType(accounts, journal, periodId, isBeban);

    let labaRows = List.empty<Types.LabaRugiRow>();
    for (r in pendRows.values()) { labaRows.add(r) };
    let bebanRowsList = List.empty<Types.LabaRugiRow>();
    for (r in bebanRows.values()) { bebanRowsList.add(r) };

    {
      periodId;
      priorPeriodId;
      pendapatan = labaRows.toArray();
      beban = bebanRowsList.toArray();
      totalPendapatan;
      totalBeban;
      labaRugiBersih = totalPendapatan - totalBeban;
      generatedAt = Time.now();
    };
  };

  // Generate Laporan Arus Kas (Cash Flow Statement) — direct method
  public func generateArusKas(
    accounts : AccountMap,
    journal : JournalMap,
    periods : PeriodMap,
    periodId : Nat,
  ) : Types.LaporanArusKas {
    // Cash inflows from operations = revenue collections (pendapatan accounts)
    // Cash outflows = expense payments (beban accounts)
    // Investing = aset tidak lancar changes
    // Financing = kewajiban jangka panjang + ekuitas changes

    var netPendapatan : Int = 0;
    var netBeban : Int = 0;
    var netInvestasi : Int = 0;
    var netPendanaan : Int = 0;
    var kasAwal : Int = 0;
    var kasAkhir : Int = 0;

    for ((_, acc) in accounts.entries()) {
      if (acc.level == #detail) {
        let bal = JournalLib.computeBalance(journal, acc.id, periodId);
        let net = netBalance(bal.debet, bal.kredit, acc.normalBalance);
        switch (acc.accountType) {
          case (#pendapatan) { netPendapatan += net };
          case (#beban) { netBeban += net };
          case (#asetTidakLancar) { netInvestasi -= net }; // increase in fixed assets = outflow
          case (#kewajibanJangkaPanjang or #ekuitas) { netPendanaan += net };
          case (#asetLancar) {
            if (isCashAccount(acc)) {
              kasAkhir += net;
            };
          };
          case _ {};
        };
      };
    };

    let netOperasi = netPendapatan - netBeban;
    let totalNet = netOperasi + netInvestasi + netPendanaan;
    kasAwal := kasAkhir - totalNet;

    let operasiRows : [Types.ArusKasRow] = [
      { description = "Penerimaan dari Pelanggan"; category = #operasi; amount = netPendapatan; isSummary = false },
      { description = "Pembayaran kepada Pemasok dan Karyawan"; category = #operasi; amount = -netBeban; isSummary = false },
    ];
    let investasiRows : [Types.ArusKasRow] = [
      { description = "Pembelian Aset Tetap"; category = #investasi; amount = netInvestasi; isSummary = false },
    ];
    let pendanaanRows : [Types.ArusKasRow] = [
      { description = "Penerimaan Pinjaman / Modal"; category = #pendanaan; amount = netPendanaan; isSummary = false },
    ];

    {
      periodId;
      operasi = operasiRows;
      investasi = investasiRows;
      pendanaan = pendanaanRows;
      netOperasi;
      netInvestasi;
      netPendanaan;
      totalNetArusKas = totalNet;
      saldoAwalKas = kasAwal;
      saldoAkhirKas = kasAkhir;
      generatedAt = Time.now();
    };
  };

  // Generate CaLK (Notes to Financial Statements)
  public func generateCaLK(
    accounts : AccountMap,
    journal : JournalMap,
    periods : PeriodMap,
    periodId : Nat,
    companyName : Text,
  ) : Types.CaLK {
    let periodName = switch (periods.get(periodId)) {
      case null { "Periode" };
      case (?p) { p.name };
    };
    let sections : [Types.CaLKSection] = [
      {
        sectionNumber = 1;
        title = "Gambaran Umum Perusahaan";
        content = companyName # " adalah perusahaan yang beroperasi sesuai dengan peraturan perundang-undangan Republik Indonesia. Laporan keuangan disusun berdasarkan Standar Akuntansi Keuangan (SAK) Indonesia (PSAK 201).";
      },
      {
        sectionNumber = 2;
        title = "Ikhtisar Kebijakan Akuntansi Signifikan";
        content = "Laporan keuangan disusun berdasarkan konsep harga perolehan (historical cost) dan dasar akrual (accrual basis), kecuali untuk laporan arus kas yang menggunakan dasar kas. Mata uang pelaporan adalah Rupiah Indonesia (IDR).";
      },
      {
        sectionNumber = 3;
        title = "Kebijakan Pengakuan Pendapatan";
        content = "Pendapatan diakui pada saat barang diserahkan atau jasa telah diberikan kepada pelanggan, sesuai dengan PSAK 72 \"Pendapatan dari Kontrak dengan Pelanggan\".";
      },
      {
        sectionNumber = 4;
        title = "Aset Tetap dan Penyusutan";
        content = "Aset tetap disajikan sebesar biaya perolehan dikurangi akumulasi penyusutan. Penyusutan dihitung menggunakan metode garis lurus (straight-line method) berdasarkan estimasi masa manfaat ekonomis masing-masing aset.";
      },
      {
        sectionNumber = 5;
        title = "Laporan Keuangan Periode " # periodName;
        content = "Laporan keuangan ini mencakup seluruh transaksi yang terjadi selama periode " # periodName # ". Angka-angka yang disajikan telah melalui proses verifikasi dan rekonsiliasi sesuai dengan prinsip akuntansi yang berlaku umum di Indonesia.";
      },
    ];
    {
      periodId;
      companyName;
      reportingCurrency = "IDR";
      sections;
      generatedAt = Time.now();
    };
  };

  // Dashboard summary for a given period
  public func generateDashboard(
    accounts : AccountMap,
    journal : JournalMap,
    periods : PeriodMap,
    periodId : Nat,
  ) : Types.DashboardSummary {
    let isAset = func(t : AccountTypes.AccountType) : Bool {
      switch (t) { case (#aset or #asetLancar or #asetTidakLancar) { true }; case _ { false } };
    };
    let isKewajiban = func(t : AccountTypes.AccountType) : Bool {
      switch (t) { case (#kewajiban or #kewajibanJangkaPendek or #kewajibanJangkaPanjang) { true }; case _ { false } };
    };

    let totalAset = sumForType(accounts, journal, periodId, isAset);
    let totalKewajiban = sumForType(accounts, journal, periodId, isKewajiban);
    let totalEkuitas = sumForType(accounts, journal, periodId, func(t) { t == #ekuitas });
    let totalPendapatan = sumForType(accounts, journal, periodId, func(t) { t == #pendapatan });
    let totalBeban = sumForType(accounts, journal, periodId, func(t) { t == #beban });

    // Kas akhir = sum of all cash/bank accounts
    var kasAkhir : Int = 0;
    for ((_, acc) in accounts.entries()) {
      if (acc.level == #detail and isCashAccount(acc)) {
        let bal = JournalLib.computeBalance(journal, acc.id, periodId);
        kasAkhir += netBalance(bal.debet, bal.kredit, acc.normalBalance);
      };
    };

    {
      periodId;
      totalAset;
      totalKewajiban;
      totalEkuitas;
      totalPendapatan;
      totalBeban;
      labaRugiBersih = totalPendapatan - totalBeban;
      kasAkhir;
    };
  };
};
