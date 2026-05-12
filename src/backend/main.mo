// SAP Backend — composition root
// Wires stable state and delegates all logic to domain mixins
import Map "mo:core/Map";
import Time "mo:core/Time";
import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import AccountsMixin "mixins/accounts-api";
import JournalMixin "mixins/journal-api";
import PeriodsMixin "mixins/periods-api";
import ReportsMixin "mixins/reports-api";
import AccountTypes "types/accounts";
import JournalTypes "types/journal";
import PeriodTypes "types/periods";
import AccountLib "lib/accounts";
import PeriodLib "lib/periods";

actor {
  // Authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Chart of Accounts state
  let accounts = Map.empty<Nat, AccountTypes.Account>();
  let accountState = { var nextId = 1 };
  include AccountsMixin(accessControlState, accounts, accountState);

  // Fiscal Periods state
  let periods = Map.empty<Nat, PeriodTypes.Period>();
  let periodState = { var nextId = 1 };
  include PeriodsMixin(accessControlState, periods, periodState);

  // Journal Entries state
  let journal = Map.empty<Nat, JournalTypes.JournalEntry>();
  let journalState = { var nextEntryId = 1; var nextLineId = 1 };
  include JournalMixin(accessControlState, accounts, journal, periods, journalState);

  // Company configuration
  let companyConfig = { var companyName = "Perusahaan Saya" };
  include ReportsMixin(accessControlState, accounts, journal, periods, companyConfig);

  // Seed state tracker (runs once on first deploy)
  let seedState = { var done = false };

  // Initialize seed data: PSAK 201 CoA + monthly periods for current year
  // Called automatically on actor init (first deploy only)
  do {
    if (not seedState.done) {
      AccountLib.seedPsak201(accounts, accountState);
      // Derive current year from Time.now() (nanoseconds since 1970)
      let nowNs : Int = Time.now();
      let nsPerYear : Int = 365 * 24 * 60 * 60 * 1_000_000_000;
      let yearInt : Int = 1970 + nowNs / nsPerYear;
      let year : Nat = if (yearInt > 0) { yearInt.toNat() } else { 2025 };
      PeriodLib.seedYear(periods, periodState, year);
      seedState.done := true;
    };
  };
};
