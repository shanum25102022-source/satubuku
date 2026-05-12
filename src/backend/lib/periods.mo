// Domain logic for fiscal period management
import List "mo:core/List";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Types "../types/periods";
import Nat "mo:core/Nat";

module {
  public type PeriodMap = Map.Map<Nat, Types.Period>;

  public func toView(p : Types.Period) : Types.PeriodView {
    {
      id = p.id;
      name = p.name;
      year = p.year;
      month = p.month;
      quarter = p.quarter;
      periodType = p.periodType;
      isLocked = p.isLocked;
      isClosed = p.isClosed;
      startDate = p.startDate;
      endDate = p.endDate;
      createdAt = p.createdAt;
      updatedAt = p.updatedAt;
    };
  };

  public func create(
    periods : PeriodMap,
    state : { var nextId : Nat },
    input : Types.PeriodInput,
  ) : Types.PeriodView {
    let id = state.nextId;
    state.nextId += 1;
    let now = Time.now();
    let p : Types.Period = {
      id;
      name = input.name;
      year = input.year;
      month = input.month;
      quarter = input.quarter;
      periodType = input.periodType;
      var isLocked = false;
      var isClosed = false;
      startDate = input.startDate;
      endDate = input.endDate;
      createdAt = now;
      var updatedAt = now;
    };
    periods.add(id, p);
    toView(p);
  };

  public func lock(periods : PeriodMap, id : Nat) : Bool {
    switch (periods.get(id)) {
      case null { false };
      case (?p) {
        p.isLocked := true;
        p.updatedAt := Time.now();
        true;
      };
    };
  };

  public func unlock(periods : PeriodMap, id : Nat) : Bool {
    switch (periods.get(id)) {
      case null { false };
      case (?p) {
        if (p.isClosed) { return false }; // cannot reopen closed period
        p.isLocked := false;
        p.updatedAt := Time.now();
        true;
      };
    };
  };

  public func close(periods : PeriodMap, id : Nat) : Bool {
    switch (periods.get(id)) {
      case null { false };
      case (?p) {
        p.isLocked := true;
        p.isClosed := true;
        p.updatedAt := Time.now();
        true;
      };
    };
  };

  public func listAll(periods : PeriodMap) : [Types.PeriodView] {
    let result = List.empty<Types.PeriodView>();
    for ((_, p) in periods.entries()) {
      result.add(toView(p));
    };
    result.toArray();
  };

  public func getById(periods : PeriodMap, id : Nat) : ?Types.PeriodView {
    switch (periods.get(id)) {
      case null { null };
      case (?p) { ?toView(p) };
    };
  };

  // Returns the first unlocked, unclosed period
  public func getActive(periods : PeriodMap) : ?Types.PeriodView {
    for ((_, p) in periods.entries()) {
      if (not p.isLocked and not p.isClosed) {
        return ?toView(p);
      };
    };
    null;
  };

  // Check if a period is open for posting
  public func isOpenForPosting(periods : PeriodMap, id : Nat) : Bool {
    switch (periods.get(id)) {
      case null { false };
      case (?p) { not p.isLocked and not p.isClosed };
    };
  };

  // Indonesian month name
  func bulanName(month : Nat) : Text {
    switch (month) {
      case 1 { "Januari" };
      case 2 { "Februari" };
      case 3 { "Maret" };
      case 4 { "April" };
      case 5 { "Mei" };
      case 6 { "Juni" };
      case 7 { "Juli" };
      case 8 { "Agustus" };
      case 9 { "September" };
      case 10 { "Oktober" };
      case 11 { "November" };
      case 12 { "Desember" };
      case _ { "" };
    };
  };

  // Seed 12 monthly periods for the given year (Unix epoch timestamps in nanoseconds)
  public func seedYear(
    periods : PeriodMap,
    state : { var nextId : Nat },
    year : Nat,
  ) {
    // Approximate: 365.25 days/year, 1 Jan 1970 = 0
    // We store nanosecond timestamps matching Time.now() format (Int)
    // Compute approximate start/end per month using fixed offsets
    let nsPerDay : Int = 86_400_000_000_000;
    // Days from epoch to Jan 1 of year (approx)
    let daysToYear : Int = (year.toInt() - 1970) * 365 + (year.toInt() - 1970) / 4;
    let monthDays : [Nat] = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    // Simple leap year check
    let isLeap = (year % 4 == 0 and year % 100 != 0) or (year % 400 == 0);
    var dayOffset : Int = daysToYear;
    for (m in Nat.range(1, 13)) {
      let daysInMonth : Nat = if (m == 2 and isLeap) { 29 } else { monthDays[m - 1] };
      let startDate = dayOffset * nsPerDay;
      let endDate = (dayOffset + daysInMonth.toInt() - 1) * nsPerDay;
      let input : Types.PeriodInput = {
        name = bulanName(m) # " " # debug_show(year);
        year;
        month = m;
        quarter = ?(((m - 1) / 3) + 1);
        periodType = #monthly;
        startDate;
        endDate;
      };
      ignore create(periods, state, input);
      dayOffset += daysInMonth.toInt();
    };
  };
};
