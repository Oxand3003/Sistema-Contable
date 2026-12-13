import { companyPage } from "@/core/tenancy/page";
import { Card, PageHeader } from "@/components/ui/card";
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
  return (
    <>
      <PageHeader
        title="Estado de resultados"
        description={scope === "year" ? `Acumulado de enero a ${periodLabel(period)}` : periodLabel(period)}
        actions={<ReportToolbar period={period} scope={scope} exportHref={`${base}/exportar/resultados?p=${period}&alcance=${scope === "year" ? "anio" : "mes"}`} />}
      />
      <Card className="max-w-3xl overflow-hidden">
        <div className="py-2"><StatementSection line={s.sales} /><StatementSection line={s.cost} negative /></div>
        <TotalRow label="Utilidad bruta" amount={r.grossProfit} />
        <div className="py-2">
          <StatementSection line={s.personnel} negative /><StatementSection line={s.services} negative />
          <StatementSection line={s.taxes} negative /><StatementSection line={s.other} negative /><StatementSection line={s.depreciation} negative />
        </div>
        <TotalRow label="Utilidad operativa" amount={r.operatingProfit} />
        <div className="py-2"><StatementSection line={s.otherIncome} /><StatementSection line={s.financial} negative /></div>
        <TotalRow label="Resultado antes de impuestos" amount={r.netProfit} strong tone="auto" />
      </Card>
    </>
  );
}
