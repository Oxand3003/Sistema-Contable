import { cn } from "@/core/lib/cn";
import { formatMoney } from "@/core/lib/money";

/** Cifra con color según su papel: Debe, Haber, con signo o total. Los ceros se ven como "—". */
export function Amount({
  value,
  kind = "neutral",
  symbol = false,
  className,
  zero = "—",
}: {
  value: number;
  kind?: "neutral" | "debit" | "credit" | "signed" | "total" | "muted";
  symbol?: boolean;
  className?: string;
  zero?: string;
}) {
  if (value === 0) return <span className={cn("tabular whitespace-nowrap text-muted", className)}>{zero}</span>;
  const color = {
    neutral: "",
    debit: "text-num-debit",
    credit: "text-num-credit",
    signed: value < 0 ? "text-num-negative" : "text-num-positive",
    total: "font-semibold text-foreground",
    muted: "text-muted",
  }[kind];
  const negative = value < 0;
  return (
    <span className={cn("tabular whitespace-nowrap font-medium", kind === "neutral" && negative && "text-num-negative", color, className)}>
      {formatMoney(value, { symbol })}
    </span>
  );
}
