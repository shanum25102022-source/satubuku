import { createActor } from "@/backend";
import type {
  DashboardSummary,
  JournalEntryView,
  JournalLine,
  LabaRugi,
  LaporanArusKas,
  Neraca,
  TrialBalance,
} from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";

function toLine(raw: unknown): JournalLine {
  const r = raw as Record<string, unknown>;
  return {
    accountId: String(r.accountId ?? ""),
    accountCode: String(r.accountCode ?? ""),
    accountName: String(r.accountName ?? ""),
    description: String(r.description ?? ""),
    debit: BigInt(String(r.debit ?? "0")),
    credit: BigInt(String(r.credit ?? "0")),
  };
}

function toEntry(raw: unknown): JournalEntryView {
  const r = raw as Record<string, unknown>;
  return {
    id: String(r.id ?? ""),
    entryNumber: String(r.entryNumber ?? ""),
    date: String(r.date ?? ""),
    description: String(r.description ?? ""),
    reference: String(r.reference ?? ""),
    status: (r.status as JournalEntryView["status"]) ?? "Draft",
    lines: ((r.lines ?? []) as unknown[]).map(toLine),
    totalDebit: BigInt(String(r.totalDebit ?? "0")),
    totalCredit: BigInt(String(r.totalCredit ?? "0")),
    createdAt: BigInt(String(r.createdAt ?? "0")),
    periodId: String(r.periodId ?? ""),
  };
}

export function useDashboard() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<DashboardSummary | null>({
    queryKey: ["dashboard"],
    queryFn: async () => {
      if (!actor) return null;
      const res = await (
        actor as unknown as {
          getDashboardSummary: () => Promise<unknown>;
        }
      ).getDashboardSummary();
      if (!res) return null;
      const r = res as Record<string, unknown>;
      return {
        companyName: String(r.companyName ?? ""),
        activePeriodName: String(r.activePeriodName ?? ""),
        totalAset: BigInt(String(r.totalAset ?? "0")),
        totalKewajiban: BigInt(String(r.totalKewajiban ?? "0")),
        totalEkuitas: BigInt(String(r.totalEkuitas ?? "0")),
        totalPendapatan: BigInt(String(r.totalPendapatan ?? "0")),
        totalBeban: BigInt(String(r.totalBeban ?? "0")),
        labaBersih: BigInt(String(r.labaBersih ?? "0")),
        jumlahAkun: Number(r.jumlahAkun ?? 0),
        jumlahJurnalDraft: Number(r.jumlahJurnalDraft ?? 0),
        jumlahJurnalPosted: Number(r.jumlahJurnalPosted ?? 0),
        recentEntries: ((r.recentEntries ?? []) as unknown[]).map(toEntry),
      } as DashboardSummary;
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30_000,
  });
}

export function useNeraca(periodId?: string) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Neraca | null>({
    queryKey: ["neraca", periodId],
    queryFn: async () => {
      if (!actor || !periodId) return null;
      const res = await (
        actor as unknown as {
          getNeracaReport: (id: string) => Promise<unknown>;
        }
      ).getNeracaReport(periodId);
      return res as Neraca | null;
    },
    enabled: !!actor && !isFetching && !!periodId,
  });
}

export function useLaporanLabaRugi(periodId?: string) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<LabaRugi | null>({
    queryKey: ["labaRugi", periodId],
    queryFn: async () => {
      if (!actor || !periodId) return null;
      const res = await (
        actor as unknown as {
          getLaporanLabaRugi: (id: string) => Promise<unknown>;
        }
      ).getLaporanLabaRugi(periodId);
      return res as LabaRugi | null;
    },
    enabled: !!actor && !isFetching && !!periodId,
  });
}

export function useLaporanArusKas(periodId?: string) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<LaporanArusKas | null>({
    queryKey: ["arusKas", periodId],
    queryFn: async () => {
      if (!actor || !periodId) return null;
      const res = await (
        actor as unknown as {
          getLaporanArusKas: (id: string) => Promise<unknown>;
        }
      ).getLaporanArusKas(periodId);
      return res as LaporanArusKas | null;
    },
    enabled: !!actor && !isFetching && !!periodId,
  });
}

export function useTrialBalance(periodId?: string) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<TrialBalance | null>({
    queryKey: ["trialBalance", periodId],
    queryFn: async () => {
      if (!actor || !periodId) return null;
      const res = await (
        actor as unknown as {
          getTrialBalance: (id: string) => Promise<unknown>;
        }
      ).getTrialBalance(periodId);
      return res as TrialBalance | null;
    },
    enabled: !!actor && !isFetching && !!periodId,
  });
}
