import { Amount } from "@/components/ui/amount";
import { formatMoney } from "@/core/lib/money";
import { cn } from "@/core/lib/cn";
import type { StatementLine } from "@/modules/accounting/domain/statements";

export function StatementSection({ line, negative }: { line: StatementLine; negative?: boolean }) {
  return (
    <div className="py-1">
      <div className="flex items-baseline justify-between gap-4 px-6 py-2.5 text-[15px] font-medium">
        <span>{line.label}</span>
        <span className={cn("tabular", negative && line.amount ? "text-num-negative" : "")}>
          {line.amount === 0 ? <span className="text-muted/60">—</span> : `${negative ? "(" : ""}${formatMoney(line.amount, { symbol: false })}${negative ? ")" : ""}`}
        </span>
      </div>
      {line.accounts?.map((a) => (
        <div key={a.code} className="flex items-baseline justify-between gap-4 px-6 py-1.5 pl-11 text-sm text-muted">
          <span className="min-w-0"><span className="tabular mr-2 text-foreground/70">{a.code}</span>{a.name}</span>
          <Amount value={a.amount} kind="muted" className="font-normal" />
        </div>
      ))}
    </div>
  );
}

export function TotalRow({ label, amount, strong, tone }: { label: string; amount: number; strong?: boolean; tone?: "auto" }) {
  return (
    <div className={cn("flex items-baseline justify-between gap-4 border-t border-border px-6", strong ? "bg-surface-2 py-4 text-lg font-semibold" : "py-3.5 text-[15px] font-semibold")}>
      <span>{label}</span>
      <Amount value={amount} kind={tone === "auto" ? "signed" : "total"} symbol zero="S/ 0.00" className="font-semibold" />
    </div>
  );
}
