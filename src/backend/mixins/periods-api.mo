// Public API mixin for fiscal period management
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import PeriodTypes "../types/periods";
import PeriodLib "../lib/periods";

mixin (
  accessControlState : AccessControl.AccessControlState,
  periods : PeriodLib.PeriodMap,
  periodState : { var nextId : Nat },
) {
  // List all fiscal periods
  public query ({ caller }) func listPeriods() : async [PeriodTypes.PeriodView] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    PeriodLib.listAll(periods);
  };

  // Get a single period
  public query ({ caller }) func getPeriod(id : Nat) : async ?PeriodTypes.PeriodView {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    PeriodLib.getById(periods, id);
  };

  // Get the currently active (open) period
  public query ({ caller }) func getActivePeriod() : async ?PeriodTypes.PeriodView {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    PeriodLib.getActive(periods);
  };

  // Create a new fiscal period (Admin only)
  public shared ({ caller }) func createPeriod(input : PeriodTypes.PeriodInput) : async PeriodTypes.PeriodView {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Hanya admin yang dapat membuat periode baru");
    };
    PeriodLib.create(periods, periodState, input);
  };

  // Lock a period (Admin only)
  public shared ({ caller }) func lockPeriod(id : Nat) : async Bool {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Hanya admin yang dapat mengunci periode");
    };
    PeriodLib.lock(periods, id);
  };

  // Unlock (reopen) a period (Admin only)
  public shared ({ caller }) func reopenPeriod(id : Nat) : async Bool {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Hanya admin yang dapat membuka kembali periode");
    };
    PeriodLib.unlock(periods, id);
  };

  // Unlock alias for contract compatibility
  public shared ({ caller }) func unlockPeriod(id : Nat) : async Bool {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized");
    };
    PeriodLib.unlock(periods, id);
  };

  // Close a period permanently (Admin only)
  public shared ({ caller }) func closePeriod(id : Nat) : async Bool {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Hanya admin yang dapat menutup periode");
    };
    PeriodLib.close(periods, id);
  };
};
