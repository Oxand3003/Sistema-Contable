import { ChevronRight } from "lucide-react";
import { Amount } from "@/components/ui/amount";
import { formatMoney } from "@/core/lib/money";
import { cn } from "@/core/lib/cn";
import type { StatementLine } from "@/modules/accounting/domain/statements";

export function StatementSection({ line, negative, scale, expanded }: {
  line: StatementLine;
  negative?: boolean;
  scale?: number;
  expanded?: boolean;
}) {
  const hasDetail = !!line.accounts?.length;
  const heading = (
    <>
      {hasDetail ? <ChevronRight className="disclosure-arrow size-4 text-muted" /> : <span />}
      <span className="wrap-anywhere">{line.label}</span>
      <span className="hidden sm:block">
        {scale && line.amount !== 0 ? (
          <span aria-hidden className="block h-2 overflow-hidden rounded-full bg-foreground/6">
            <span
              className={cn("block h-full rounded-full", negative ? "bg-chart-2" : "bg-chart-1")}
              style={{ width: `${Math.abs(line.amount) / scale * 100}%` }}
            />
          </span>
        ) : null}
      </span>
      <span className={cn("tabular text-right font-semibold", negative && line.amount ? "text-num-negative" : "")}>
        {line.amount === 0 ? <span className="text-muted">—</span> : `${negative ? "(" : ""}${formatMoney(line.amount, { symbol: false })}${negative ? ")" : ""}`}
      </span>
    </>
  );

  return hasDetail ? (
    <details open={expanded} className="border-b border-border/65 last:border-0">
      <summary className="statement-line hover:bg-primary/5">{heading}</summary>
      <div className="bg-surface/45 px-4 py-1 sm:px-6">
        {line.accounts?.map((a) => (
          <div key={a.code} className="ml-2 flex items-baseline justify-between gap-3 border-l border-primary/25 py-2 pl-3 text-[13px] text-muted sm:pl-6 sm:text-sm">
            <span className="min-w-0 wrap-anywhere"><span className="tabular mr-2 font-medium text-foreground">{a.code}</span>{a.name}</span>
            <Amount value={a.amount} kind="muted" className="font-normal" />
          </div>
        ))}
      </div>
    </details>
  ) : <div className="statement-line empty-line text-muted">{heading}</div>;
}

export function TotalRow({ label, amount, strong, tone }: { label: string; amount: number; strong?: boolean; tone?: "auto" }) {
  return (
    <div className={cn("flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-t border-border px-4 font-semibold sm:px-6", strong ? "bg-primary/10 py-4 text-base sm:text-lg" : "bg-foreground/5 py-3 text-[15px]")}>
      <span>{label}</span>
      <Amount value={amount} kind={tone === "auto" ? "signed" : "total"} symbol zero="S/ 0.00" className="ml-auto font-semibold" />
    </div>
  );
}
