import { createActor } from "@/backend";
import type { JournalEntryView, JournalLine } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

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

export function useJournalEntries(periodId?: string) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<JournalEntryView[]>({
    queryKey: ["journalEntries", periodId],
    queryFn: async () => {
      if (!actor) return [];
      const res = await (
        actor as unknown as {
          listJournalEntries: (periodId?: string) => Promise<unknown[]>;
        }
      ).listJournalEntries(periodId);
      return (res ?? []).map(toEntry);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useJournalEntry(id: string) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<JournalEntryView | null>({
    queryKey: ["journalEntry", id],
    queryFn: async () => {
      if (!actor || !id) return null;
      const res = await (
        actor as unknown as {
          getJournalEntry: (id: string) => Promise<unknown>;
        }
      ).getJournalEntry(id);
      return res ? toEntry(res) : null;
    },
    enabled: !!actor && !isFetching && !!id,
  });
}

interface CreateEntryInput {
  date: string;
  description: string;
  reference: string;
  periodId: string;
  lines: Array<{
    accountId: string;
    description: string;
    debit: bigint;
    credit: bigint;
  }>;
}

export function useCreateJournalEntry() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateEntryInput) => {
      if (!actor) throw new Error("Tidak terhubung ke backend");
      return (
        actor as unknown as {
          createJournalEntry: (d: unknown) => Promise<unknown>;
        }
      ).createJournalEntry(data);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["journalEntries"] }),
  });
}

export function usePostJournalEntry() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Tidak terhubung ke backend");
      return (
        actor as unknown as {
          postJournalEntry: (id: string) => Promise<unknown>;
        }
      ).postJournalEntry(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["journalEntries"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
