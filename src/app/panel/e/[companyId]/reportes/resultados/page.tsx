import { companyPage } from "@/core/tenancy/page";
import { ChartNoAxesColumn } from "lucide-react";
import { Card, CardHeader, PageHeader } from "@/components/ui/card";
import { ReportToolbar } from "@/components/accounting/report-toolbar";
import { StatementSection, TotalRow } from "@/components/accounting/statement";
import { periodLabel } from "@/core/lib/period";
import { movements, scopeOf, scopeRange } from "@/modules/reports/service";
import { incomeStatement } from "@/modules/accounting/domain/statements";

/** Estado de resultados por naturaleza (RF08). */
export default async function IncomeStatementPage(props: { params: Promise<{ companyId: string }>; searchParams: Promise<Record<string, string>> }) {
  const { company, period, base, search } = await companyPage(props.params, props.searchParams);
  const scope = scopeOf(search);
  const { from, to } = scopeRange(period, scope);
  const r = incomeStatement(await movements(company, from, to));
  const s = r.sections;
  // Escala común de las barras, sin alterar los importes del informe.
  const scale = Math.max(1, ...Object.values(s).map((line) => Math.abs(line.amount)));
  return (
    <>
      <PageHeader
        title="Estado de resultados"
        description={`${company.businessName} · ${scope === "year" ? `Acumulado de enero a ${periodLabel(period)}` : periodLabel(period)}`}
        actions={<ReportToolbar period={period} scope={scope} exportHref={`${base}/exportar/resultados?p=${period}&alcance=${scope === "year" ? "anio" : "mes"}`} />}
      />
      <Card className="income-report overflow-hidden">
        <CardHeader
          icon={<ChartNoAxesColumn />}
          title="Ingresos y gastos"
          description="Importes en soles. Despliega cada rubro para revisar sus cuentas."
          action={
            <label className="flex cursor-pointer items-center gap-2 text-[13px] font-medium text-muted print:hidden">
              <input type="checkbox" className="size-4 accent-primary" /> Mostrar todos los rubros
            </label>
          }
        />
        <StatementSection line={s.sales} scale={scale} />
        <StatementSection line={s.cost} scale={scale} negative />
        <TotalRow label="Utilidad bruta" amount={r.grossProfit} />
        <StatementSection line={s.personnel} scale={scale} negative />
        <StatementSection line={s.services} scale={scale} negative />
        <StatementSection line={s.taxes} scale={scale} negative />
        <StatementSection line={s.other} scale={scale} negative />
        <StatementSection line={s.depreciation} scale={scale} negative />
        <TotalRow label="Utilidad operativa" amount={r.operatingProfit} />
        <StatementSection line={s.otherIncome} scale={scale} />
        <StatementSection line={s.financial} scale={scale} negative />
        <TotalRow label="Resultado antes de impuestos" amount={r.netProfit} strong tone="auto" />
      </Card>
    </>
  );
}
