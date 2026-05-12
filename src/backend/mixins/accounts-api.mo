// Public API mixin for Chart of Accounts
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import AccountTypes "../types/accounts";
import AccountLib "../lib/accounts";

mixin (
  accessControlState : AccessControl.AccessControlState,
  accounts : AccountLib.AccountMap,
  accountState : { var nextId : Nat },
) {
  // List all Chart of Accounts entries (any authenticated user)
  public query ({ caller }) func listAccounts() : async [AccountTypes.AccountView] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    AccountLib.listAll(accounts);
  };

  // Get a single account by ID
  public query ({ caller }) func getAccount(id : Nat) : async ?AccountTypes.AccountView {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    AccountLib.getById(accounts, id);
  };

  // Get account by code
  public query ({ caller }) func getAccountByCode(code : Text) : async ?AccountTypes.AccountView {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    AccountLib.getByCode(accounts, code);
  };

  // Create a new account (Admin only)
  public shared ({ caller }) func createAccount(input : AccountTypes.AccountInput) : async AccountTypes.AccountView {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Hanya admin yang dapat membuat akun baru");
    };
    AccountLib.create(accounts, accountState, input, false);
  };

  // Update an existing account (Admin only)
  public shared ({ caller }) func updateAccount(id : Nat, input : AccountTypes.AccountInput) : async ?AccountTypes.AccountView {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Hanya admin yang dapat mengubah akun");
    };
    AccountLib.update(accounts, id, input);
  };

  // Deactivate an account (Admin only)
  public shared ({ caller }) func deactivateAccount(id : Nat) : async Bool {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Hanya admin yang dapat menonaktifkan akun");
    };
    AccountLib.deactivate(accounts, id);
  };

  // Alias for frontend: deleteAccount maps to deactivate
  public shared ({ caller }) func deleteAccount(id : Nat) : async Bool {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Hanya admin yang dapat menghapus akun");
    };
    AccountLib.deactivate(accounts, id);
  };
};
