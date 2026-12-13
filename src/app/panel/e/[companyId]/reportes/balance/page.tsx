import styles from "@/components/accounting/accounting-tables.module.css";
import { companyPage } from "@/core/tenancy/page";
import { Badge, Card, EmptyState, PageHeader } from "@/components/ui/card";
import { Table, TBody, TD, TH, THead, TR, TotalTR } from "@/components/ui/table";
import { CircleCheck, Equal, EqualNot, TriangleAlert } from "lucide-react";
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
        description={`${company.businessName} · ${scope === "year" ? `Enero a ${periodLabel(period)}` : periodLabel(period)}`}
        actions={<ReportToolbar period={period} scope={scope} exportHref={`${base}/exportar/balance?p=${period}&alcance=${scope === "year" ? "anio" : "mes"}`} />}
      />
      <Card className="overflow-hidden">
        {tb.rows.length === 0 ? <EmptyState title="Sin movimientos" /> : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
              <div className="flex flex-wrap items-center gap-3">
                {tb.balanced ? <Badge tone="success" className="gap-2 rounded-full px-3 py-2 text-sm"><CircleCheck className="size-4" />Cuadrado</Badge>
                  : <Badge tone="danger" className="gap-2 rounded-full px-3 py-2 text-sm"><TriangleAlert className="size-4" />Descuadrado</Badge>}
                <p className="text-[13px] text-muted">{tb.rows.length} {tb.rows.length === 1 ? "cuenta" : "cuentas"} con movimiento</p>
              </div>
              <div className="flex min-w-0 flex-wrap items-center gap-3 sm:gap-6">
                <div>
                  <p className="mb-1 text-[13px] text-muted">Total Debe</p>
                  <Amount value={tb.totals.debit} symbol kind="debit" className="text-base font-semibold tracking-tight sm:text-xl" />
                </div>
                <span className="grid size-8 place-items-center rounded-full border border-border bg-surface/65 shadow-[inset_0_1px_var(--shine)]">
                  {tb.balanced ? <Equal className="size-4 text-success" /> : <EqualNot className="size-4 text-danger" />}
                </span>
                <div>
                  <p className="mb-1 text-[13px] text-muted">Total Haber</p>
                  <Amount value={tb.totals.credit} symbol kind="credit" className="text-base font-semibold tracking-tight sm:text-xl" />
                </div>
              </div>
            </div>
            <Table className={`${styles.rows} ${styles.balance}`} aria-label="Balance de comprobación en soles">
              <THead>
                <tr>
                  <TH scope="col">Cuenta</TH>
                  <TH scope="col">Denominación</TH>
                  <TH numeric scope="col" className="text-num-debit">Debe</TH>
                  <TH numeric scope="col" className="text-num-credit">Haber</TH>
                  <TH numeric scope="col" className="text-num-debit">Saldo deudor</TH>
                  <TH numeric scope="col" className="text-num-credit">Saldo acreedor</TH>
                </tr>
              </THead>
              <TBody>
                {tb.rows.map((r) => (
                  <TR key={r.code}>
                    <TD><span className="tabular inline-block rounded-md border border-border/80 bg-surface/70 px-2 py-1 font-semibold">{r.code}</span></TD><TD className="min-w-60"><span className="leading-snug" title={r.name}>{r.name}</span></TD>
                    <TD numeric data-label="Debe"><Amount value={r.debit} kind="debit" /></TD><TD numeric data-label="Haber"><Amount value={r.credit} kind="credit" /></TD>
                    <TD numeric data-label="Saldo deudor"><Amount value={r.debitBalance} kind="debit" className="font-semibold" /></TD><TD numeric data-label="Saldo acreedor"><Amount value={r.creditBalance} kind="credit" className="font-semibold" /></TD>
                  </TR>
                ))}
                <TotalTR>
                  <TD colSpan={2}>Totales</TD>
                  <TD numeric data-label="Debe"><Amount value={tb.totals.debit} kind="total" /></TD><TD numeric data-label="Haber"><Amount value={tb.totals.credit} kind="total" /></TD>
                  <TD numeric data-label="Saldo deudor"><Amount value={tb.totals.debitBalance} kind="total" /></TD><TD numeric data-label="Saldo acreedor"><Amount value={tb.totals.creditBalance} kind="total" /></TD>
                </TotalTR>
              </TBody>
            </Table>
          </>
        )}
      </Card>
    </>
  );
}
