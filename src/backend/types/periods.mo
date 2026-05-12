// Fiscal Period management types
module {
  public type PeriodType = {
    #monthly;
    #quarterly;
    #annual;
  };

  public type Period = {
    id : Nat;
    name : Text;          // e.g. "Januari 2025", "Q1 2025", "2025"
    year : Nat;
    month : Nat;          // 1..12; for annual use 1
    quarter : ?Nat;       // 1..4 for quarterly
    periodType : PeriodType;
    var isLocked : Bool;
    var isClosed : Bool;
    startDate : Int;      // Timestamp
    endDate : Int;        // Timestamp
    createdAt : Int;
    var updatedAt : Int;
  };

  public type PeriodId = Nat;

  public type PeriodView = {
    id : Nat;
    name : Text;
    year : Nat;
    month : Nat;
    quarter : ?Nat;
    periodType : PeriodType;
    isLocked : Bool;
    isClosed : Bool;
    startDate : Int;
    endDate : Int;
    createdAt : Int;
    updatedAt : Int;
  };

  public type PeriodInput = {
    name : Text;
    year : Nat;
    month : Nat;
    quarter : ?Nat;
    periodType : PeriodType;
    startDate : Int;
    endDate : Int;
  };
};
