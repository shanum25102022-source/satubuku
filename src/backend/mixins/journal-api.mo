// Public API mixin for Journal Entries
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import JournalTypes "../types/journal";
import AccountLib "../lib/accounts";
import JournalLib "../lib/journal";
import PeriodLib "../lib/periods";

mixin (
  accessControlState : AccessControl.AccessControlState,
  accounts : AccountLib.AccountMap,
  journal : JournalLib.JournalMap,
  periods : PeriodLib.PeriodMap,
  journalState : { var nextEntryId : Nat; var nextLineId : Nat },
) {
  // Create a journal entry (validates debit == credit)
  public shared ({ caller }) func createJournalEntry(
    input : JournalTypes.JournalEntryInput
  ) : async { #ok : JournalTypes.JournalSummary; #err : Text } {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    JournalLib.create(journal, accounts, periods, journalState, input, caller);
  };

  // Post a draft entry (draft → posted)
  public shared ({ caller }) func postJournalEntry(id : Nat) : async { #ok; #err : Text } {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    JournalLib.post(journal, periods, id, caller);
  };

  // Get full entry with all lines
  public query ({ caller }) func getJournalEntry(id : Nat) : async ?JournalTypes.JournalEntryView {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    switch (JournalLib.getById(journal, id)) {
      case null { null };
      case (?entry) { ?JournalLib.toView(entry) };
    };
  };

  // List journal entries with filters
  public query ({ caller }) func listJournalEntries(
    filterPeriodId : ?Nat,
    filterAccountId : ?Nat,
    filterStatus : ?JournalTypes.JournalStatus,
    fromDate : ?Int,
    toDate : ?Int,
  ) : async [JournalTypes.JournalSummary] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    JournalLib.list(journal, filterPeriodId, filterAccountId, filterStatus, fromDate, toDate);
  };
};
