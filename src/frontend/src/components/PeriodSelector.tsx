import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePeriods } from "@/hooks/usePeriods";
import { useActivePeriod } from "@/hooks/usePeriods";
import { useAppStore } from "@/store/appStore";
import { CalendarDays } from "lucide-react";
import { useEffect } from "react";

export function PeriodSelector() {
  const { data: periods, isLoading } = usePeriods();
  const { data: activePeriod } = useActivePeriod();
  const { selectedPeriodId, setSelectedPeriodId } = useAppStore();

  useEffect(() => {
    if (!selectedPeriodId && activePeriod) {
      setSelectedPeriodId(activePeriod.id);
    }
  }, [activePeriod, selectedPeriodId, setSelectedPeriodId]);

  const periodList = periods ?? [];
  const currentId = selectedPeriodId ?? activePeriod?.id ?? "";

  return (
    <Select
      value={currentId}
      onValueChange={setSelectedPeriodId}
      disabled={isLoading || periodList.length === 0}
    >
      <SelectTrigger
        data-ocid="period_selector"
        className="h-8 w-52 gap-1.5 border-border bg-muted/40 text-xs font-medium"
      >
        <CalendarDays className="size-3.5 shrink-0 text-muted-foreground" />
        <SelectValue placeholder="Pilih Periode" />
      </SelectTrigger>
      <SelectContent data-ocid="period_selector.dropdown_menu">
        {periodList.length === 0 && (
          <div className="px-3 py-2 text-xs text-muted-foreground">
            Belum ada periode
          </div>
        )}
        {periodList.map((p) => (
          <SelectItem key={p.id} value={p.id} className="text-xs">
            <span className="flex items-center gap-2">
              {p.name}
              {p.status === "Aktif" && (
                <span className="rounded-full bg-primary/20 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                  Aktif
                </span>
              )}
              {p.status === "Tertutup" && (
                <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                  Tutup
                </span>
              )}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
