import { cn } from "@/lib/utils";

interface CurrencyDisplayProps {
  amount: bigint | number;
  showSign?: boolean;
  colored?: boolean;
  className?: string;
  compact?: boolean;
}

export function formatIDR(amount: bigint | number, compact = false): string {
  const num = typeof amount === "bigint" ? Number(amount) : amount;
  if (compact && Math.abs(num) >= 1_000_000) {
    const millions = num / 1_000_000;
    return `Rp ${millions.toFixed(1)}jt`;
  }
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

export function CurrencyDisplay({
  amount,
  showSign = false,
  colored = false,
  className,
  compact = false,
}: CurrencyDisplayProps) {
  const num = typeof amount === "bigint" ? Number(amount) : amount;
  const isNeg = num < 0;

  return (
    <span
      className={cn(
        "font-mono tabular-nums",
        colored && isNeg && "text-destructive",
        colored && !isNeg && num > 0 && "text-primary",
        className,
      )}
    >
      {showSign && num > 0 ? "+" : ""}
      {formatIDR(amount, compact)}
    </span>
  );
}
