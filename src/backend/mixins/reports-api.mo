// Public API mixin for financial reports (PSAK 201)
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import ReportTypes "../types/reports";
import AccountLib "../lib/accounts";
import JournalLib "../lib/journal";
import PeriodLib "../lib/periods";
import ReportLib "../lib/reports";

mixin (
  accessControlState : AccessControl.AccessControlState,
  accounts : AccountLib.AccountMap,
  journal : JournalLib.JournalMap,
  periods : PeriodLib.PeriodMap,
  companyConfig : { var companyName : Text },
) {
  // Neraca (Statement of Financial Position)
  public query ({ caller }) func getNeracaReport(
    periodId : Nat,
    priorPeriodId : ?Nat,
  ) : async ReportTypes.Neraca {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    ReportLib.generateNeraca(accounts, journal, periods, periodId, priorPeriodId);
  };

  // Laba Rugi (Income Statement)
  public query ({ caller }) func getLaporanLabaRugi(
    periodId : Nat,
    priorPeriodId : ?Nat,
  ) : async ReportTypes.LabaRugi {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    ReportLib.generateLabaRugi(accounts, journal, periods, periodId, priorPeriodId);
  };

  // Laporan Arus Kas (Cash Flow Statement)
  public query ({ caller }) func getLaporanArusKas(
    periodId : Nat,
  ) : async ReportTypes.LaporanArusKas {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    ReportLib.generateArusKas(accounts, journal, periods, periodId);
  };

  // CaLK (Notes to Financial Statements)
  public query ({ caller }) func getCatatan(
    periodId : Nat,
  ) : async ReportTypes.CaLK {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    ReportLib.generateCaLK(accounts, journal, periods, periodId, companyConfig.companyName);
  };

  // Dashboard summary for selected period
  public query ({ caller }) func getDashboardSummary(
    periodId : Nat,
  ) : async ReportTypes.DashboardSummary {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    ReportLib.generateDashboard(accounts, journal, periods, periodId);
  };

  // Trial balance for a period
  public query ({ caller }) func getTrialBalance(
    periodId : Nat,
  ) : async [ReportTypes.AccountBalance] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    ReportLib.computeTrialBalance(accounts, journal, periodId);
  };

  // Get company name (any user)
  public query ({ caller }) func getCompanyName() : async Text {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    companyConfig.companyName;
  };

  // Update company name (Admin only)
  public shared ({ caller }) func setCompanyName(name : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Hanya admin yang dapat mengubah nama perusahaan");
    };
    companyConfig.companyName := name;
  };
};
