// Common cross-cutting types shared across all SAP domains
module {
  public type UserId = Principal;
  public type Timestamp = Int; // nanoseconds from Time.now()
  public type Amount = Int;    // IDR in cents/sen (avoid floating point)

  // Role-based access (maps to authorization #admin/#user/#guest)
  public type UserRole = {
    #owner;      // Owner / Admin — full access
    #accountant; // Can post journal entries and view reports
    #viewer;     // Read-only access
  };

  public type Currency = {
    #IDR;
  };

  // Standard fiscal period
  public type PeriodType = {
    #monthly;
    #quarterly;
    #annual;
  };

  public type Period = {
    id : Nat;
    year : Nat;
    month : Nat; // 1..12; for quarterly/annual may be start month
    periodType : PeriodType;
    var isLocked : Bool;
    createdAt : Timestamp;
  };

  public type PeriodId = Nat;
};
