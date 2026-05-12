import { createActor } from "@/backend";
import type { Account } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

function toAccount(raw: unknown): Account {
  const r = raw as Record<string, unknown>;
  return {
    id: String(r.id ?? ""),
    code: String(r.code ?? ""),
    name: String(r.name ?? ""),
    accountType: (r.accountType as Account["accountType"]) ?? "Aset",
    normalBalance: (r.normalBalance as Account["normalBalance"]) ?? "Debet",
    description: String(r.description ?? ""),
    isActive: Boolean(r.isActive ?? true),
    parentId: r.parentId != null ? String(r.parentId) : null,
    balance: BigInt(String(r.balance ?? "0")),
  };
}

export function useAccounts() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Account[]>({
    queryKey: ["accounts"],
    queryFn: async () => {
      if (!actor) return [];
      const res = await (
        actor as unknown as { listAccounts: () => Promise<unknown[]> }
      ).listAccounts();
      return (res ?? []).map(toAccount);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAccount(id: string) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Account | null>({
    queryKey: ["account", id],
    queryFn: async () => {
      if (!actor || !id) return null;
      const res = await (
        actor as unknown as { getAccount: (id: string) => Promise<unknown> }
      ).getAccount(id);
      return res ? toAccount(res) : null;
    },
    enabled: !!actor && !isFetching && !!id,
  });
}

export function useCreateAccount() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Omit<Account, "id" | "balance">) => {
      if (!actor) throw new Error("Tidak terhubung ke backend");
      return (
        actor as unknown as { createAccount: (d: unknown) => Promise<unknown> }
      ).createAccount(data);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["accounts"] }),
  });
}

export function useUpdateAccount() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: { id: string; data: Partial<Account> }) => {
      if (!actor) throw new Error("Tidak terhubung ke backend");
      return (
        actor as unknown as {
          updateAccount: (id: string, d: unknown) => Promise<unknown>;
        }
      ).updateAccount(id, data);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["accounts"] }),
  });
}

export function useDeleteAccount() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Tidak terhubung ke backend");
      return (
        actor as unknown as { deleteAccount: (id: string) => Promise<unknown> }
      ).deleteAccount(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["accounts"] }),
  });
}
