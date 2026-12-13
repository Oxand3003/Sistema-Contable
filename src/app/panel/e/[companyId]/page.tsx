import Link from "next/link";
import { BookCheck, Plus } from "lucide-react";
import { companyPage } from "@/core/tenancy/page";
import { Badge, Card, CardBody, CardHeader, EmptyState, PageHeader, Stat } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { BarChart } from "@/components/ui/bar-chart";
import { PeriodPicker } from "@/components/layout/period-picker";
import { formatMoney, toCents } from "@/core/lib/money";
import { periodLabel, periodRange } from "@/core/lib/period";
import { monthlyTotals, movements } from "@/modules/reports/service";
import { incomeStatement } from "@/modules/accounting/domain/statements";
import { recentEntries } from "@/modules/accounting/service";
import { liquidation } from "@/modules/taxes/service";
import { REGIMES, booksForRegime } from "@/modules/companies/domain/regimes";

const BOOK_LABEL: Record<string, string> = {
  ventas: "Registro de Ventas", compras: "Registro de Compras", diario: "Libro Diario", mayor: "Libro Mayor",
  "diario-simplificado": "Libro Diario Simplificado", "caja-bancos": "Libro Caja y Bancos", inventarios: "Inventarios y Balances",
};
const MONTH_SHORT = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Set", "Oct", "Nov", "Dic"];

export default async function CompanyDashboard(props: { params: Promise<{ companyId: string }>; searchParams: Promise<Record<string, string>> }) {
  const { company, period, base } = await companyPage(props.params, props.searchParams);
  const { from, to } = periodRange(period);
  const [series, mv, liq, recent] = await Promise.all([
    monthlyTotals(company, period, 6),
    movements(company, from, to),
    liquidation(company, period),
    recentEntries(company),
  ]);
  const current = series.at(-1)!;
  const prev = series.at(-2)!;
  const profit = incomeStatement(mv).netProfit;
  const change = prev.sales ? ((current.sales - prev.sales) / prev.sales) * 100 : null;

  return (
    <>
      <PageHeader
        title={company.businessName}
        description={<span className="flex flex-wrap items-center gap-2">RUC {company.ruc} <Badge tone="primary">{REGIMES[company.taxRegime].name}</Badge></span>}
        actions={<>
          <PeriodPicker period={period} />
          <ButtonLink href={`${base}/ventas/nuevo`} variant="secondary"><Plus className="size-4" /> Venta</ButtonLink>
          <ButtonLink href={`${base}/compras/nuevo`}><Plus className="size-4" /> Compra</ButtonLink>
        </>}
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label={`Ventas · ${periodLabel(period)}`} value={formatMoney(current.sales)}
          hint={change === null ? "Sin ventas el mes anterior" : `${change >= 0 ? "+" : ""}${change.toFixed(1)}% vs. mes anterior`} />
        <Stat label="Compras" value={formatMoney(current.purchases)} hint="Base imponible + no gravado" />
        <Stat label="Impuestos por pagar" value={formatMoney(liq.result.totalPayable)} 
          hint={`IGV ${formatMoney(liq.result.igv.payable)} · Renta ${formatMoney(liq.result.ir.payable)}`} />
        <Stat label="Resultado del mes" value={<span className={profit < 0 ? "text-danger" : ""}>{formatMoney(profit)}</span>} hint="Según asientos registrados" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_340px]">
        <Card>
          <CardHeader title="Ventas y compras" description="Últimos 6 meses, en soles" />
          <CardBody>
            <BarChart
              data={series.map((s) => ({ label: `${MONTH_SHORT[Number(s.period.slice(4)) - 1]} ${s.period.slice(2, 4)}`, values: { sales: s.sales, purchases: s.purchases } }))}
              series={[{ key: "sales", label: "Ventas", color: "var(--chart-1)" }, { key: "purchases", label: "Compras", color: "var(--chart-2)" }]}
            />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Libros obligatorios" description={`Según ${REGIMES[company.taxRegime].short}`} />
          <CardBody className="space-y-3">
            {booksForRegime(company.taxRegime, company.taxRegime === "RER" ? 0 : 301).map((b) => (
              <div key={b} className="flex items-center gap-2.5 text-[15px]"><BookCheck className="size-4 text-primary" /> {BOOK_LABEL[b]}</div>
            ))}
            {company.taxRegime !== "RER" && <p className="pt-1 text-xs text-muted">Hasta 300 UIT de ingresos anuales basta con Ventas, Compras y Diario Simplificado.</p>}
          </CardBody>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader title="Últimos asientos" action={company.taxRegime !== "RER" && <Link href={`${base}/asientos`} className="text-sm font-medium text-primary hover:underline">Ver Libro Diario</Link>} />
        {recent.length === 0 ? (
          <EmptyState title="Aún no hay movimientos" description="Cuando registres una venta o una compra, su asiento aparecerá aquí." />
        ) : (
          <div className="divide-y divide-border">
            {recent.map((e) => (
              <div key={e.id} className="flex items-center justify-between gap-4 px-6 py-3.5">
                <div className="min-w-0">
                  <p className="line-clamp-1 text-[15px] font-medium" title={e.description}>{e.description}</p>
                  <p className="mt-0.5 text-[13px] text-muted">{e.date} · Asiento {e.period}-{String(e.number).padStart(4, "0")}</p>
                </div>
                <span className={`tabular shrink-0 font-semibold ${e.source === "sale" ? "text-num-positive" : e.source === "purchase" ? "text-num-credit" : "text-num-debit"}`}>{formatMoney(toCents(e.total))}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </>
  );
}
