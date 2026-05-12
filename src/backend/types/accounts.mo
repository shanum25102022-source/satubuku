// Chart of Accounts — PSAK 201 aligned
module {
  // PSAK 201 account classifications
  public type AccountType = {
    #aset;           // Assets
    #kewajiban;      // Liabilities
    #ekuitas;        // Equity
    #pendapatan;     // Revenue
    #beban;          // Expenses
    #asetLancar;     // Current Assets (sub of Aset)
    #asetTidakLancar; // Non-current Assets (sub of Aset)
    #kewajibanJangkaPendek;  // Current Liabilities
    #kewajibanJangkaPanjang; // Non-current Liabilities
  };

  public type NormalBalance = {
    #debet;  // Debit normal balance (Aset, Beban)
    #kredit; // Credit normal balance (Kewajiban, Ekuitas, Pendapatan)
  };

  public type AccountLevel = {
    #header; // Parent/group account (no direct postings)
    #detail; // Leaf account (accepts postings)
  };

  public type Account = {
    id : Nat;
    code : Text;          // e.g. "1-1001"
    name : Text;          // e.g. "Kas dan Setara Kas"
    accountType : AccountType;
    normalBalance : NormalBalance;
    level : AccountLevel;
    parentId : ?Nat;      // null for root accounts
    var isActive : Bool;
    isSystemAccount : Bool; // pre-populated PSAK accounts
    createdAt : Int;
    var updatedAt : Int;
  };

  public type AccountId = Nat;

  // Public/shared-safe version (no var fields)
  public type AccountView = {
    id : Nat;
    code : Text;
    name : Text;
    accountType : AccountType;
    normalBalance : NormalBalance;
    level : AccountLevel;
    parentId : ?Nat;
    isActive : Bool;
    isSystemAccount : Bool;
    createdAt : Int;
    updatedAt : Int;
  };

  // Input DTO for create/update
  public type AccountInput = {
    code : Text;
    name : Text;
    accountType : AccountType;
    normalBalance : NormalBalance;
    level : AccountLevel;
    parentId : ?Nat;
  };
};
