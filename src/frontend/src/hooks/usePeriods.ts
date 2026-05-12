import { createActor } from "@/backend";
import type { Period } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

function toPeriod(raw: unknown): Period {
  const r = raw as Record<string, unknown>;
  return {
    id: String(r.id ?? ""),
    name: String(r.name ?? ""),
    startDate: String(r.startDate ?? ""),
    endDate: String(r.endDate ?? ""),
    status: (r.status as Period["status"]) ?? "Aktif",
    year: Number(r.year ?? 0),
    month: Number(r.month ?? 0),
  };
}

export function usePeriods() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Period[]>({
    queryKey: ["periods"],
    queryFn: async () => {
      if (!actor) return [];
      const res = await (
        actor as unknown as {
          listPeriods: () => Promise<unknown[]>;
        }
      ).listPeriods();
      return (res ?? []).map(toPeriod);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useActivePeriod() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Period | null>({
    queryKey: ["activePeriod"],
    queryFn: async () => {
      if (!actor) return null;
      const res = await (
        actor as unknown as {
          getActivePeriod: () => Promise<unknown>;
        }
      ).getActivePeriod();
      return res ? toPeriod(res) : null;
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreatePeriod() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Omit<Period, "id" | "status">) => {
      if (!actor) throw new Error("Tidak terhubung ke backend");
      return (
        actor as unknown as {
          createPeriod: (d: unknown) => Promise<unknown>;
        }
      ).createPeriod(data);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["periods"] }),
  });
}

export function useClosePeriod() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Tidak terhubung ke backend");
      return (
        actor as unknown as {
          closePeriod: (id: string) => Promise<unknown>;
        }
      ).closePeriod(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["periods"] });
      qc.invalidateQueries({ queryKey: ["activePeriod"] });
    },
  });
}
