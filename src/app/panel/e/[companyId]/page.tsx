import Link from "next/link";
import { ArrowRight, BookCheck, ChartNoAxesCombined, ChevronRight, Info, Landmark, NotebookPen, Plus, Receipt, ShoppingCart } from "lucide-react";
import { companyPage } from "@/core/tenancy/page";
import { Badge, Card, CardBody, CardHeader, EmptyState, PageHeader, Stat } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { ShortDate } from "@/components/ui/short-date";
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

      <div className="glass company-summary grid grid-cols-2 rounded-2xl border border-border xl:grid-cols-4">
        <Stat icon={<Receipt />} label="Ventas" value={formatMoney(current.sales)}
          hint={change === null ? "Sin ventas el mes anterior" : `${change >= 0 ? "+" : ""}${change.toFixed(1)}% vs. mes anterior`} />
        <Stat icon={<ShoppingCart />} tone="accent" label="Compras" value={formatMoney(current.purchases)} hint="Base imponible + no gravado" />
        <Stat icon={<Landmark />} tone="info" label="Impuestos por pagar" value={formatMoney(liq.result.totalPayable)}
          hint={<><span className="inline-block">IGV {formatMoney(liq.result.igv.payable)}</span> · <span className="inline-block">Renta {formatMoney(liq.result.ir.payable)}</span></>} />
        <Stat icon={<ChartNoAxesCombined />} tone="success" label="Resultado del mes" value={<span className={profit < 0 ? "text-danger" : "text-primary"}>{formatMoney(profit)}</span>} hint="Según asientos registrados" />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Card>
          <CardHeader title="Ventas y compras" description={`Últimos 6 meses en soles · ${periodLabel(period)}`} />
          <CardBody>
            <BarChart
              height={214}
              data={series.map((s) => ({ label: `${MONTH_SHORT[Number(s.period.slice(4)) - 1]} ${s.period.slice(2, 4)}`, values: { sales: s.sales, purchases: s.purchases } }))}
              series={[{ key: "sales", label: "Ventas", color: "var(--chart-1)" }, { key: "purchases", label: "Compras", color: "var(--chart-2)" }]}
            />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Libros obligatorios" action={<Badge tone="primary">{REGIMES[company.taxRegime].short}</Badge>} />
          <CardBody className="space-y-3.5">
            {booksForRegime(company.taxRegime, company.taxRegime === "RER" ? 0 : 301).map((b) => (
              <div key={b} className="flex items-center gap-2.5 text-sm"><BookCheck className="size-4 text-primary" /> {BOOK_LABEL[b]}</div>
            ))}
            {company.taxRegime !== "RER" && <p className="flex gap-2 border-t border-border pt-3 text-[13px] leading-relaxed text-muted"><Info className="mt-0.5 size-4 shrink-0"/>Hasta 300 UIT de ingresos anuales basta con Ventas, Compras y Diario Simplificado.</p>}
          </CardBody>
        </Card>
      </div>

      <Card className="mt-5 overflow-hidden">
        <CardHeader title="Últimos asientos" action={company.taxRegime !== "RER" && <Link href={`${base}/asientos`} className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">Ver Libro Diario <ArrowRight className="size-4" /></Link>} />
        {recent.length === 0 ? (
          <EmptyState title="Aún no hay movimientos" description="Cuando registres una venta o una compra, su asiento aparecerá aquí." />
        ) : (
          <>
            {recent.slice(0, 3).map((entry) => <RecentEntry key={entry.id} entry={entry} />)}
            {recent.length > 3 && (
              <details>
                <summary className="flex items-center justify-center gap-1.5 py-3 text-sm font-medium text-primary hover:bg-primary/5">
                  <ChevronRight className="disclosure-arrow size-4" /> Asientos anteriores ({recent.length - 3})
                </summary>
                {recent.slice(3).map((entry) => <RecentEntry key={entry.id} entry={entry} />)}
              </details>
            )}
          </>
        )}
      </Card>
    </>
  );
}

function RecentEntry({ entry }: { entry: Awaited<ReturnType<typeof recentEntries>>[number] }) {
  const sale = entry.source === "sale";
  const purchase = entry.source === "purchase";
  const Icon = sale ? Receipt : purchase ? ShoppingCart : NotebookPen;
  const color = sale ? "text-num-positive" : purchase ? "text-num-credit" : "text-num-debit";
  // En los asientos automáticos la glosa incluye tipo, comprobante y razón social.
  const parts = entry.description.split(" · ");
  const concept = (sale || purchase) && parts.length >= 3 ? parts.slice(2).join(" · ") : entry.description;
  return (
    <details className="border-b border-border/65 last:border-b-0">
      <summary className="grid grid-cols-[auto_1fr_auto_auto] items-center gap-x-2.5 gap-y-0.5 px-4 py-3 hover:bg-primary/5 sm:grid-cols-[auto_7rem_1fr_auto_auto] sm:gap-x-4 sm:px-5">
        <span className={`row-span-2 grid size-8 place-items-center rounded-full bg-current/8 sm:row-span-1 ${color}`}>
          <Icon className="size-4" aria-label={sale ? "Venta" : purchase ? "Compra" : "Asiento"} />
        </span>
        <ShortDate value={entry.date} className="col-start-2 row-start-2 text-xs text-muted sm:row-start-1 sm:text-sm" />
        <span className="col-start-2 row-start-1 truncate text-sm font-medium sm:col-start-3">{concept}</span>
        <span className={`tabular row-span-2 text-sm font-semibold sm:row-span-1 sm:text-[15px] ${color}`}>{formatMoney(toCents(entry.total))}</span>
        <ChevronRight className="disclosure-arrow row-span-2 size-4 text-muted sm:row-span-1" />
      </summary>
      <div className="bg-surface-2/60 px-4 py-3 text-sm sm:pl-17">
        <p className="wrap-anywhere">{entry.description}</p>
        <p className="tabular mt-1 text-xs text-muted">Asiento {entry.period}-{String(entry.number).padStart(4, "0")}</p>
      </div>
    </details>
  );
}
