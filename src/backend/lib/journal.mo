// Domain logic for Journal Entries — dual-entry bookkeeping
import List "mo:core/List";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Types "../types/journal";
import AccountTypes "../types/accounts";
import PeriodTypes "../types/periods";

module {
  public type JournalMap = Map.Map<Nat, Types.JournalEntry>;
  public type AccountMap = Map.Map<Nat, AccountTypes.Account>;
  public type PeriodMap = Map.Map<Nat, PeriodTypes.Period>;

  // Convert internal mutable JournalEntry to shared-safe view
  public func toView(e : Types.JournalEntry) : Types.JournalEntryView {
    {
      id = e.id;
      date = e.date;
      reference = e.reference;
      description = e.description;
      periodId = e.periodId;
      lines = e.lines;
      status = e.status;
      createdBy = e.createdBy;
      createdAt = e.createdAt;
      updatedAt = e.updatedAt;
    };
  };

  // Build a JournalSummary from an entry
  func toSummary(e : Types.JournalEntry) : Types.JournalSummary {
    var totalDebet : Int = 0;
    var totalKredit : Int = 0;
    for (l in e.lines.values()) {
      totalDebet += l.debet;
      totalKredit += l.kredit;
    };
    {
      id = e.id;
      date = e.date;
      reference = e.reference;
      description = e.description;
      periodId = e.periodId;
      totalDebet;
      totalKredit;
      status = e.status;
      createdBy = e.createdBy;
      createdAt = e.createdAt;
    };
  };

  // Validate that total debits == total credits
  public func validateBalance(lines : [Types.JournalLineInput]) : Bool {
    if (lines.size() < 2) { return false };
    var totalDebet : Int = 0;
    var totalKredit : Int = 0;
    for (l in lines.values()) {
      totalDebet += l.debet;
      totalKredit += l.kredit;
    };
    totalDebet == totalKredit and totalDebet > 0;
  };

  // Create a draft journal entry (validates debit == credit)
  public func create(
    journal : JournalMap,
    accounts : AccountMap,
    periods : PeriodMap,
    state : { var nextEntryId : Nat; var nextLineId : Nat },
    input : Types.JournalEntryInput,
    caller : Principal,
  ) : { #ok : Types.JournalSummary; #err : Text } {
    if (not validateBalance(input.lines)) {
      return #err("Total debet harus sama dengan total kredit dan harus lebih dari nol");
    };
    // Verify period exists and is open
    switch (periods.get(input.periodId)) {
      case null { return #err("Periode tidak ditemukan") };
      case (?p) {
        if (p.isLocked or p.isClosed) {
          return #err("Periode sudah dikunci atau ditutup");
        };
      };
    };
    // Verify all account IDs exist
    for (l in input.lines.values()) {
      switch (accounts.get(l.accountId)) {
        case null { return #err("Akun tidak ditemukan: " # debug_show(l.accountId)) };
        case (?acc) {
          if (not acc.isActive) {
            return #err("Akun tidak aktif: " # acc.code);
          };
        };
      };
    };
    let entryId = state.nextEntryId;
    state.nextEntryId += 1;
    let now = Time.now();
    // Build lines
    let builtLines = List.empty<Types.JournalLine>();
    for (li in input.lines.values()) {
      let lineId = state.nextLineId;
      state.nextLineId += 1;
      builtLines.add({
        id = lineId;
        journalId = entryId;
        accountId = li.accountId;
        debet = li.debet;
        kredit = li.kredit;
        description = li.description;
      });
    };
    let entry : Types.JournalEntry = {
      id = entryId;
      date = input.date;
      reference = input.reference;
      description = input.description;
      periodId = input.periodId;
      lines = builtLines.toArray();
      status = #draft;
      createdBy = caller;
      createdAt = now;
      var updatedAt = now;
    };
    journal.add(entryId, entry);
    #ok(toSummary(entry));
  };

  // Post a draft entry (draft → posted)
  public func post(
    journal : JournalMap,
    periods : PeriodMap,
    id : Nat,
    caller : Principal,
  ) : { #ok; #err : Text } {
    switch (journal.get(id)) {
      case null { #err("Jurnal tidak ditemukan") };
      case (?entry) {
        switch (entry.status) {
          case (#posted) { #err("Jurnal sudah diposting") };
          case (#reversed) { #err("Jurnal sudah dibalik") };
          case (#draft) {
            switch (periods.get(entry.periodId)) {
              case null { #err("Periode tidak ditemukan") };
              case (?p) {
                if (p.isLocked or p.isClosed) {
                  #err("Periode sudah dikunci atau ditutup");
                } else {
                  // Replace entry with posted status (status is immutable, replace whole record)
                  let now = Time.now();
                  let posted : Types.JournalEntry = {
                    id = entry.id;
                    date = entry.date;
                    reference = entry.reference;
                    description = entry.description;
                    periodId = entry.periodId;
                    lines = entry.lines;
                    status = #posted;
                    createdBy = entry.createdBy;
                    createdAt = entry.createdAt;
                    var updatedAt = now;
                  };
                  journal.add(id, posted);
                  #ok;
                };
              };
            };
          };
        };
      };
    };
  };

  // List entries with optional filters
  public func list(
    journal : JournalMap,
    filterPeriodId : ?Nat,
    filterAccountId : ?Nat,
    filterStatus : ?Types.JournalStatus,
    fromDate : ?Int,
    toDate : ?Int,
  ) : [Types.JournalSummary] {
    let result = List.empty<Types.JournalSummary>();
    for ((_, entry) in journal.entries()) {
      var match = true;
      switch (filterPeriodId) {
        case (?pid) { if (entry.periodId != pid) { match := false } };
        case null {};
      };
      switch (filterStatus) {
        case (?st) {
          switch (st, entry.status) {
            case (#draft, #draft) {};
            case (#posted, #posted) {};
            case (#reversed, #reversed) {};
            case _ { match := false };
          };
        };
        case null {};
      };
      switch (fromDate) {
        case (?fd) { if (entry.date < fd) { match := false } };
        case null {};
      };
      switch (toDate) {
        case (?td) { if (entry.date > td) { match := false } };
        case null {};
      };
      switch (filterAccountId) {
        case (?aid) {
          let hasAccount = entry.lines.find(func(l : Types.JournalLine) : Bool {
            l.accountId == aid
          });
          switch (hasAccount) {
            case null { match := false };
            case _ {};
          };
        };
        case null {};
      };
      if (match) { result.add(toSummary(entry)) };
    };
    result.toArray();
  };

  // Get full entry with lines
  public func getById(journal : JournalMap, id : Nat) : ?Types.JournalEntry {
    journal.get(id);
  };

  // Get all posted lines for a specific account within a period
  public func getLinesForAccount(
    journal : JournalMap,
    accountId : Nat,
    periodId : Nat,
  ) : [Types.JournalLine] {
    let result = List.empty<Types.JournalLine>();
    for ((_, entry) in journal.entries()) {
      if (entry.periodId == periodId) {
        switch (entry.status) {
          case (#posted) {
            for (l in entry.lines.values()) {
              if (l.accountId == accountId) { result.add(l) };
            };
          };
          case _ {};
        };
      };
    };
    result.toArray();
  };

  // Compute running balance for an account in a period (posted entries only)
  public func computeBalance(
    journal : JournalMap,
    accountId : Nat,
    periodId : Nat,
  ) : { debet : Int; kredit : Int; net : Int } {
    let lines = getLinesForAccount(journal, accountId, periodId);
    var totalDebet : Int = 0;
    var totalKredit : Int = 0;
    for (l in lines.values()) {
      totalDebet += l.debet;
      totalKredit += l.kredit;
    };
    { debet = totalDebet; kredit = totalKredit; net = totalDebet - totalKredit };
  };
};
