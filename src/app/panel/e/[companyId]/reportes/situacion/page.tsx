import { companyPage } from "@/core/tenancy/page";
import { Badge, Card, CardHeader, PageHeader } from "@/components/ui/card";
import { PeriodPicker } from "@/components/layout/period-picker";
import { ButtonLink } from "@/components/ui/button";
import { StatementSection, TotalRow } from "@/components/accounting/statement";
import { periodLabel, periodRange } from "@/core/lib/period";
import { movements } from "@/modules/reports/service";
import { balanceSheet } from "@/modules/accounting/domain/statements";
import { Download, Landmark, Wallet } from "lucide-react";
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
        description={<>{company.businessName} · Al cierre de {periodLabel(period)} · {b.balanced ? <Badge tone="success">Activo = Pasivo + Patrimonio</Badge> : <Badge tone="danger">No cuadra</Badge>}</>}
        actions={<><PeriodPicker period={period} /><ButtonLink href={`${base}/exportar/situacion?p=${period}`} variant="secondary" prefetch={false}><Download className="size-4" /> Excel</ButtonLink></>}
      />
      <Card className="overflow-hidden">
        <section aria-label="Activo">
          <CardHeader title="Activo" icon={<Wallet />} />
          <StatementSection line={b.current} expanded />
          <StatementSection line={b.nonCurrent} expanded />
          <TotalRow label="Total activo" amount={b.totalAssets} strong />
        </section>
        <section aria-label="Pasivo y patrimonio" className="border-t border-primary/20">
          <CardHeader title="Pasivo y patrimonio" icon={<Landmark />} />
          <StatementSection line={b.liabilities} expanded />
          <TotalRow label="Total pasivo" amount={b.totalLiabilities} />
          <StatementSection line={b.equity} expanded />
          <div className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-3 text-sm font-medium sm:px-6">
            <span className="pl-6">Resultado del ejercicio</span>
            <Amount value={b.periodResult} kind="signed" className="ml-auto" />
          </div>
          <TotalRow label="Total patrimonio" amount={b.totalEquity} />
          <TotalRow label="Total pasivo y patrimonio" amount={b.totalLiabilities + b.totalEquity} strong />
        </section>
      </Card>
    </>
  );
}
