import { companyPage } from "@/core/tenancy/page";
import { Badge, Card, CardHeader, PageHeader } from "@/components/ui/card";
import { PeriodPicker } from "@/components/layout/period-picker";
import { ButtonLink } from "@/components/ui/button";
import { StatementSection, TotalRow } from "@/components/accounting/statement";
import { periodLabel, periodRange } from "@/core/lib/period";
import { movements } from "@/modules/reports/service";
import { balanceSheet } from "@/modules/accounting/domain/statements";
import { Download } from "lucide-react";
import { Amount } from "@/components/ui/amount";


/** Estado de situación financiera al cierre del periodo (RF08). Saldos acumulados desde el inicio. */
export default async function BalanceSheetPage(props: { params: Promise<{ companyId: string }>; searchParams: Promise<Record<string, string>> }) {
  const { company, period, base } = await companyPage(props.params, props.searchParams);
  const { to } = periodRange(period);
  const b = balanceSheet(await movements(company, null, to));
  return (
    <>
      <PageHeader
        title="Estado de situación financiera"
        description={<>Al cierre de {periodLabel(period)} · {b.balanced ? <Badge tone="success">Activo = Pasivo + Patrimonio</Badge> : <Badge tone="danger">No cuadra</Badge>}</>}
        actions={<><PeriodPicker period={period} /><ButtonLink href={`${base}/exportar/situacion?p=${period}`} variant="secondary" prefetch={false}><Download className="size-4" /> Excel</ButtonLink></>}
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="h-fit overflow-hidden">
          <CardHeader title="Activo" />
          <div className="py-2"><StatementSection line={b.current} /><StatementSection line={b.nonCurrent} /></div>
          <TotalRow label="Total activo" amount={b.totalAssets} strong />
        </Card>
        <Card className="h-fit overflow-hidden">
          <CardHeader title="Pasivo y patrimonio" />
          <div className="py-2"><StatementSection line={b.liabilities} /></div>
          <TotalRow label="Total pasivo" amount={b.totalLiabilities} />
          <div className="py-2">
            <StatementSection line={b.equity} />
            <div className="flex justify-between px-6 py-2.5 text-[15px] font-medium"><span>Resultado del ejercicio</span><Amount value={b.periodResult} kind="signed" /></div>
          </div>
          <TotalRow label="Total patrimonio" amount={b.totalEquity} />
          <TotalRow label="Total pasivo y patrimonio" amount={b.totalLiabilities + b.totalEquity} strong />
        </Card>
      </div>
    </>
  );
}
