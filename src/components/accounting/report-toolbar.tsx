import Link from "next/link";
import { Download } from "lucide-react";
import { PeriodPicker } from "@/components/layout/period-picker";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/core/lib/cn";

/** Periodo + alcance (mes / acumulado del año) + exportar (RF08, RF11). */
export function ReportToolbar({ period, scope, exportHref }: { period: string; scope: "month" | "year"; exportHref: string }) {
  const tab = (s: "month" | "year", label: string) => (
    <Link href={`?p=${period}&alcance=${s === "year" ? "anio" : "mes"}`} className={cn("rounded-md px-3 py-1.5 text-sm font-medium transition", scope === s ? "bg-surface text-foreground shadow-sm" : "text-muted hover:text-foreground")}>
      {label}
    </Link>
  );
  return (
    <>
      <div className="inline-flex rounded-lg bg-surface-2 p-1">{tab("month", "Mes")}{tab("year", "Acumulado año")}</div>
      <PeriodPicker period={period} />
      <ButtonLink href={exportHref} variant="secondary" prefetch={false}><Download className="size-4" /> Excel</ButtonLink>
    </>
  );
}
