import { companyPage } from "@/core/tenancy/page";
import { Badge, Card, EmptyState, PageHeader } from "@/components/ui/card";
import { Table, TBody, TD, TH, THead, TR, TotalTR } from "@/components/ui/table";
import { Amount } from "@/components/ui/amount";

import { ReportToolbar } from "@/components/accounting/report-toolbar";
import { periodLabel } from "@/core/lib/period";
import { movements, scopeOf, scopeRange } from "@/modules/reports/service";
import { trialBalance } from "@/modules/accounting/domain/statements";


export default async function TrialBalancePage(props: { params: Promise<{ companyId: string }>; searchParams: Promise<Record<string, string>> }) {
  const { company, period, base, search } = await companyPage(props.params, props.searchParams);
  const scope = scopeOf(search);
  const { from, to } = scopeRange(period, scope);
  const tb = trialBalance(await movements(company, from, to));
  return (
    <>
      <PageHeader
        title="Balance de comprobación"
        description={<>{scope === "year" ? `Enero a ${periodLabel(period)}` : periodLabel(period)} · {tb.balanced ? <Badge tone="success">Cuadrado</Badge> : <Badge tone="danger">Descuadrado</Badge>}</>}
        actions={<ReportToolbar period={period} scope={scope} exportHref={`${base}/exportar/balance?p=${period}&alcance=${scope === "year" ? "anio" : "mes"}`} />}
      />
      <Card className="overflow-hidden">
        {tb.rows.length === 0 ? <EmptyState title="Sin movimientos" /> : (
          <Table>
            <THead>
              <tr><TH>Cuenta</TH><TH>Denominación</TH><TH numeric className="text-num-debit">Debe</TH><TH numeric className="text-num-credit">Haber</TH><TH numeric className="text-num-debit">Saldo deudor</TH><TH numeric className="text-num-credit">Saldo acreedor</TH></tr>
            </THead>
            <TBody>
              {tb.rows.map((r) => (
                <TR key={r.code}>
                  <TD className="tabular font-semibold">{r.code}</TD><TD className="min-w-60"><span className="line-clamp-2 leading-snug" title={r.name}>{r.name}</span></TD>
                  <TD numeric><Amount value={r.debit} kind="debit" /></TD><TD numeric><Amount value={r.credit} kind="credit" /></TD>
                  <TD numeric><Amount value={r.debitBalance} kind="debit" className="font-semibold" /></TD><TD numeric><Amount value={r.creditBalance} kind="credit" className="font-semibold" /></TD>
                </TR>
              ))}
              <TotalTR>
                <TD colSpan={2}>Totales</TD>
                <TD numeric><Amount value={tb.totals.debit} kind="total" /></TD><TD numeric><Amount value={tb.totals.credit} kind="total" /></TD>
                <TD numeric><Amount value={tb.totals.debitBalance} kind="total" /></TD><TD numeric><Amount value={tb.totals.creditBalance} kind="total" /></TD>
              </TotalTR>
            </TBody>
          </Table>
        )}
      </Card>
    </>
  );
}
