// Domain logic for Chart of Accounts (CoA) — PSAK 201
import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Types "../types/accounts";

module {
  public type AccountMap = Map.Map<Nat, Types.Account>;

  // Convert internal mutable record to shared-safe view
  public func toView(a : Types.Account) : Types.AccountView {
    {
      id = a.id;
      code = a.code;
      name = a.name;
      accountType = a.accountType;
      normalBalance = a.normalBalance;
      level = a.level;
      parentId = a.parentId;
      isActive = a.isActive;
      isSystemAccount = a.isSystemAccount;
      createdAt = a.createdAt;
      updatedAt = a.updatedAt;
    };
  };

  // Create a new account from input DTO
  public func create(
    accounts : AccountMap,
    state : { var nextId : Nat },
    input : Types.AccountInput,
    isSystem : Bool,
  ) : Types.AccountView {
    let id = state.nextId;
    state.nextId += 1;
    let now = Time.now();
    let acc : Types.Account = {
      id;
      code = input.code;
      name = input.name;
      accountType = input.accountType;
      normalBalance = input.normalBalance;
      level = input.level;
      parentId = input.parentId;
      var isActive = true;
      isSystemAccount = isSystem;
      createdAt = now;
      var updatedAt = now;
    };
    accounts.add(id, acc);
    toView(acc);
  };

  // Update an existing account
  public func update(
    accounts : AccountMap,
    id : Nat,
    input : Types.AccountInput,
  ) : ?Types.AccountView {
    switch (accounts.get(id)) {
      case null { null };
      case (?acc) {
        let now = Time.now();
        // Replace entry with updated immutable fields; preserve mutable state
        let updated : Types.Account = {
          id = acc.id;
          code = input.code;
          name = input.name;
          accountType = input.accountType;
          normalBalance = input.normalBalance;
          level = input.level;
          parentId = input.parentId;
          var isActive = acc.isActive;
          isSystemAccount = acc.isSystemAccount;
          createdAt = acc.createdAt;
          var updatedAt = now;
        };
        accounts.add(id, updated);
        ?toView(updated);
      };
    };
  };

  // Soft-delete (deactivate) an account
  public func deactivate(accounts : AccountMap, id : Nat) : Bool {
    switch (accounts.get(id)) {
      case null { false };
      case (?acc) {
        acc.isActive := false;
        acc.updatedAt := Time.now();
        true;
      };
    };
  };

  // List all accounts
  public func listAll(accounts : AccountMap) : [Types.AccountView] {
    let result = List.empty<Types.AccountView>();
    for ((_, acc) in accounts.entries()) {
      result.add(toView(acc));
    };
    result.toArray();
  };

  // Get one account by id
  public func getById(accounts : AccountMap, id : Nat) : ?Types.AccountView {
    switch (accounts.get(id)) {
      case null { null };
      case (?acc) { ?toView(acc) };
    };
  };

  // Get one account by code
  public func getByCode(accounts : AccountMap, code : Text) : ?Types.AccountView {
    for ((_, acc) in accounts.entries()) {
      if (acc.code == code) { return ?toView(acc) };
    };
    null;
  };

  // Internal helper: add a seed account and return its id
  func addSeed(
    accounts : AccountMap,
    state : { var nextId : Nat },
    code : Text,
    name : Text,
    aType : Types.AccountType,
    nb : Types.NormalBalance,
    level : Types.AccountLevel,
    parentId : ?Nat,
  ) : Nat {
    let id = state.nextId;
    state.nextId += 1;
    let now = Time.now();
    let acc : Types.Account = {
      id; code; name;
      accountType = aType;
      normalBalance = nb;
      level;
      parentId;
      var isActive = true;
      isSystemAccount = true;
      createdAt = now;
      var updatedAt = now;
    };
    accounts.add(id, acc);
    id;
  };

  // Seed PSAK 201 standard chart of accounts into an empty map
  public func seedPsak201(
    accounts : AccountMap,
    state : { var nextId : Nat },
  ) {
    // === ASET LANCAR ===
    let asetLancarId = addSeed(accounts, state, "1", "Aset Lancar", #asetLancar, #debet, #header, null);
    ignore addSeed(accounts, state, "1-1001", "Kas", #asetLancar, #debet, #detail, ?asetLancarId);
    ignore addSeed(accounts, state, "1-1002", "Bank BCA", #asetLancar, #debet, #detail, ?asetLancarId);
    ignore addSeed(accounts, state, "1-1003", "Bank Mandiri", #asetLancar, #debet, #detail, ?asetLancarId);
    ignore addSeed(accounts, state, "1-1101", "Piutang Usaha", #asetLancar, #debet, #detail, ?asetLancarId);
    ignore addSeed(accounts, state, "1-1102", "Piutang Lain-lain", #asetLancar, #debet, #detail, ?asetLancarId);
    ignore addSeed(accounts, state, "1-1201", "Persediaan Barang Dagang", #asetLancar, #debet, #detail, ?asetLancarId);
    ignore addSeed(accounts, state, "1-1301", "Biaya Dibayar Dimuka", #asetLancar, #debet, #detail, ?asetLancarId);
    ignore addSeed(accounts, state, "1-1302", "Pajak Dibayar Dimuka (PPN)", #asetLancar, #debet, #detail, ?asetLancarId);
    ignore addSeed(accounts, state, "1-1401", "Uang Muka Pembelian", #asetLancar, #debet, #detail, ?asetLancarId);

    // === ASET TIDAK LANCAR ===
    let asetTdkLancarId = addSeed(accounts, state, "2", "Aset Tidak Lancar", #asetTidakLancar, #debet, #header, null);
    ignore addSeed(accounts, state, "2-1001", "Tanah", #asetTidakLancar, #debet, #detail, ?asetTdkLancarId);
    ignore addSeed(accounts, state, "2-1002", "Bangunan", #asetTidakLancar, #debet, #detail, ?asetTdkLancarId);
    ignore addSeed(accounts, state, "2-1003", "Akum. Penyusutan Bangunan", #asetTidakLancar, #kredit, #detail, ?asetTdkLancarId);
    ignore addSeed(accounts, state, "2-1004", "Peralatan Kantor", #asetTidakLancar, #debet, #detail, ?asetTdkLancarId);
    ignore addSeed(accounts, state, "2-1005", "Akum. Penyusutan Peralatan", #asetTidakLancar, #kredit, #detail, ?asetTdkLancarId);
    ignore addSeed(accounts, state, "2-1006", "Kendaraan", #asetTidakLancar, #debet, #detail, ?asetTdkLancarId);
    ignore addSeed(accounts, state, "2-1007", "Akum. Penyusutan Kendaraan", #asetTidakLancar, #kredit, #detail, ?asetTdkLancarId);
    ignore addSeed(accounts, state, "2-2001", "Aset Tidak Berwujud", #asetTidakLancar, #debet, #detail, ?asetTdkLancarId);
    ignore addSeed(accounts, state, "2-2002", "Investasi Jangka Panjang", #asetTidakLancar, #debet, #detail, ?asetTdkLancarId);

    // === KEWAJIBAN JANGKA PENDEK ===
    let kwjbPendekId = addSeed(accounts, state, "3", "Kewajiban Jangka Pendek", #kewajibanJangkaPendek, #kredit, #header, null);
    ignore addSeed(accounts, state, "3-1001", "Hutang Usaha", #kewajibanJangkaPendek, #kredit, #detail, ?kwjbPendekId);
    ignore addSeed(accounts, state, "3-1002", "Hutang Lain-lain", #kewajibanJangkaPendek, #kredit, #detail, ?kwjbPendekId);
    ignore addSeed(accounts, state, "3-1101", "Hutang Pajak (PPh 21)", #kewajibanJangkaPendek, #kredit, #detail, ?kwjbPendekId);
    ignore addSeed(accounts, state, "3-1102", "Hutang Pajak (PPN Keluaran)", #kewajibanJangkaPendek, #kredit, #detail, ?kwjbPendekId);
    ignore addSeed(accounts, state, "3-1201", "Biaya Yang Masih Harus Dibayar", #kewajibanJangkaPendek, #kredit, #detail, ?kwjbPendekId);
    ignore addSeed(accounts, state, "3-1301", "Uang Muka Pelanggan", #kewajibanJangkaPendek, #kredit, #detail, ?kwjbPendekId);
    ignore addSeed(accounts, state, "3-1401", "Hutang Bank Jangka Pendek", #kewajibanJangkaPendek, #kredit, #detail, ?kwjbPendekId);

    // === KEWAJIBAN JANGKA PANJANG ===
    let kwjbPanjangId = addSeed(accounts, state, "4", "Kewajiban Jangka Panjang", #kewajibanJangkaPanjang, #kredit, #header, null);
    ignore addSeed(accounts, state, "4-1001", "Hutang Bank Jangka Panjang", #kewajibanJangkaPanjang, #kredit, #detail, ?kwjbPanjangId);
    ignore addSeed(accounts, state, "4-1002", "Hutang Obligasi", #kewajibanJangkaPanjang, #kredit, #detail, ?kwjbPanjangId);
    ignore addSeed(accounts, state, "4-1003", "Liabilitas Imbalan Kerja", #kewajibanJangkaPanjang, #kredit, #detail, ?kwjbPanjangId);

    // === EKUITAS ===
    let ekuitasId = addSeed(accounts, state, "5", "Ekuitas", #ekuitas, #kredit, #header, null);
    ignore addSeed(accounts, state, "5-1001", "Modal Saham", #ekuitas, #kredit, #detail, ?ekuitasId);
    ignore addSeed(accounts, state, "5-1002", "Tambahan Modal Disetor", #ekuitas, #kredit, #detail, ?ekuitasId);
    ignore addSeed(accounts, state, "5-1003", "Saldo Laba (Rugi)", #ekuitas, #kredit, #detail, ?ekuitasId);
    ignore addSeed(accounts, state, "5-1004", "Laba (Rugi) Tahun Berjalan", #ekuitas, #kredit, #detail, ?ekuitasId);
    ignore addSeed(accounts, state, "5-1005", "Dividen", #ekuitas, #debet, #detail, ?ekuitasId);

    // === PENDAPATAN ===
    let pendapatanId = addSeed(accounts, state, "6", "Pendapatan", #pendapatan, #kredit, #header, null);
    ignore addSeed(accounts, state, "6-1001", "Penjualan", #pendapatan, #kredit, #detail, ?pendapatanId);
    ignore addSeed(accounts, state, "6-1002", "Retur Penjualan", #pendapatan, #debet, #detail, ?pendapatanId);
    ignore addSeed(accounts, state, "6-1003", "Potongan Penjualan", #pendapatan, #debet, #detail, ?pendapatanId);
    let pendLainId = addSeed(accounts, state, "6-2000", "Pendapatan Lain-lain", #pendapatan, #kredit, #header, ?pendapatanId);
    ignore addSeed(accounts, state, "6-2001", "Pendapatan Bunga", #pendapatan, #kredit, #detail, ?pendLainId);
    ignore addSeed(accounts, state, "6-2002", "Laba Penjualan Aset", #pendapatan, #kredit, #detail, ?pendLainId);

    // === BEBAN POKOK PENJUALAN ===
    let hppId = addSeed(accounts, state, "7", "Beban Pokok Penjualan", #beban, #debet, #header, null);
    ignore addSeed(accounts, state, "7-1001", "Harga Pokok Penjualan", #beban, #debet, #detail, ?hppId);

    // === BEBAN OPERASIONAL ===
    let bebanOpId = addSeed(accounts, state, "8", "Beban Operasional", #beban, #debet, #header, null);
    ignore addSeed(accounts, state, "8-1001", "Beban Gaji dan Upah", #beban, #debet, #detail, ?bebanOpId);
    ignore addSeed(accounts, state, "8-1002", "Beban Sewa", #beban, #debet, #detail, ?bebanOpId);
    ignore addSeed(accounts, state, "8-1003", "Beban Listrik dan Air", #beban, #debet, #detail, ?bebanOpId);
    ignore addSeed(accounts, state, "8-1004", "Beban Telepon dan Internet", #beban, #debet, #detail, ?bebanOpId);
    ignore addSeed(accounts, state, "8-1005", "Beban Perlengkapan Kantor", #beban, #debet, #detail, ?bebanOpId);
    ignore addSeed(accounts, state, "8-1006", "Beban Penyusutan", #beban, #debet, #detail, ?bebanOpId);
    ignore addSeed(accounts, state, "8-1007", "Beban Pemasaran", #beban, #debet, #detail, ?bebanOpId);
    ignore addSeed(accounts, state, "8-1008", "Beban Perjalanan Dinas", #beban, #debet, #detail, ?bebanOpId);
    ignore addSeed(accounts, state, "8-1009", "Beban Asuransi", #beban, #debet, #detail, ?bebanOpId);
    ignore addSeed(accounts, state, "8-1010", "Beban Pajak", #beban, #debet, #detail, ?bebanOpId);

    // === BEBAN LAIN-LAIN ===
    let bebanLainId = addSeed(accounts, state, "9", "Beban Lain-lain", #beban, #debet, #header, null);
    ignore addSeed(accounts, state, "9-1001", "Beban Bunga", #beban, #debet, #detail, ?bebanLainId);
    ignore addSeed(accounts, state, "9-1002", "Kerugian Penjualan Aset", #beban, #debet, #detail, ?bebanLainId);
    ignore addSeed(accounts, state, "9-1003", "Beban Lain-lain", #beban, #debet, #detail, ?bebanLainId);
  };
};
