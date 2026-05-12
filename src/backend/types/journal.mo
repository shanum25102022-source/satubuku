// Journal Entry types — dual-entry bookkeeping
module {
  public type JournalLineInput = {
    accountId : Nat;
    debet : Int;   // IDR amount, 0 if credit line
    kredit : Int;  // IDR amount, 0 if debit line
    description : Text;
  };

  public type JournalLine = {
    id : Nat;
    journalId : Nat;
    accountId : Nat;
    debet : Int;
    kredit : Int;
    description : Text;
  };

  public type JournalStatus = {
    #draft;
    #posted;  // validated and committed
    #reversed; // reversed by a reversing entry
  };

  public type JournalEntry = {
    id : Nat;
    date : Int;           // Timestamp of the transaction
    reference : Text;     // e.g. invoice number
    description : Text;
    periodId : Nat;
    lines : [JournalLine];
    status : JournalStatus;
    createdBy : Principal;
    createdAt : Int;
    var updatedAt : Int;
  };

  // Shared-safe view type (no var fields)
  public type JournalEntryView = {
    id : Nat;
    date : Int;
    reference : Text;
    description : Text;
    periodId : Nat;
    lines : [JournalLine];
    status : JournalStatus;
    createdBy : Principal;
    createdAt : Int;
    updatedAt : Int;
  };

  public type JournalId = Nat;

  public type JournalEntryInput = {
    date : Int;
    reference : Text;
    description : Text;
    periodId : Nat;
    lines : [JournalLineInput];
  };

  // Lightweight summary for list views
  public type JournalSummary = {
    id : Nat;
    date : Int;
    reference : Text;
    description : Text;
    periodId : Nat;
    totalDebet : Int;
    totalKredit : Int;
    status : JournalStatus;
    createdBy : Principal;
    createdAt : Int;
  };
};
