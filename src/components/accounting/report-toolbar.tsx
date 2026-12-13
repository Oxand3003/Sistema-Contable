import Link from "next/link";
import { Download } from "lucide-react";
import { PeriodPicker } from "@/components/layout/period-picker";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/core/lib/cn";

/** Periodo + alcance (mes / acumulado del año) + exportar (RF08, RF11). */
export function ReportToolbar({ period, scope, exportHref }: { period: string; scope: "month" | "year"; exportHref: string }) {
  const tab = (s: "month" | "year", label: string) => (
    <Link href={`?p=${period}&alcance=${s === "year" ? "anio" : "mes"}`} className={cn("rounded-lg px-3 py-1.5 text-sm font-medium transition-colors", scope === s ? "bg-surface text-primary shadow-sm" : "text-muted hover:text-foreground")}>
      {label}
    </Link>
  );
  return (
    <>
      <div className="scope inline-flex rounded-xl border border-border bg-surface-2 p-[3px]">{tab("month", "Mes")}{tab("year", "Acumulado año")}</div>
      <PeriodPicker period={period} />
      <ButtonLink href={exportHref} variant="secondary" prefetch={false}><Download className="size-4" /> Excel</ButtonLink>
    </>
  );
}
