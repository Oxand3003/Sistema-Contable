import Link from "next/link";
import { ChevronRight, Download, ListTree } from "lucide-react";
import styles from "@/components/accounting/accounting-tables.module.css";
import { companyPage } from "@/core/tenancy/page";
import { Card, CardHeader, EmptyState, PageHeader } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { PeriodPicker } from "@/components/layout/period-picker";
import { ShortDate } from "@/components/ui/short-date";
import { Amount } from "@/components/ui/amount";
import { formatMoney } from "@/core/lib/money";
import { periodLabel, periodRange } from "@/core/lib/period";
import { cn } from "@/core/lib/cn";
import { ledgerFor, movements } from "@/modules/reports/service";

/** Libro Mayor (RF07): resumen por cuenta y detalle de la cuenta elegida. */
export default async function LedgerPage(props: { params: Promise<{ companyId: string }>; searchParams: Promise<Record<string, string>> }) {
  const { company, period, base, search } = await companyPage(props.params, props.searchParams);
  const { from, to } = periodRange(period);
  const mv = await movements(company, from, to);
  const selected = typeof search.cuenta === "string" ? search.cuenta : mv[0]?.code;
  const detail = selected ? await ledgerFor(company, selected, from, to) : null;
  const name = mv.find((m) => m.code === selected)?.name ?? "";

  return (
    <>
      <PageHeader
        title="Libro Mayor"
        description={`Movimientos por cuenta en ${periodLabel(period)}`}
        actions={<><PeriodPicker period={period} /><ButtonLink href={`${base}/exportar/mayor?p=${period}`} variant="secondary" prefetch={false}><Download className="size-4" /> Excel</ButtonLink></>}
      />
      {mv.length === 0 ? <Card><EmptyState title="Sin movimientos en este periodo" /></Card> : (
        <div className="space-y-5">
          <Card className="overflow-hidden">
            <details open>
              <summary className="panel-heading flex items-center gap-2 px-4 py-3.5 text-sm font-semibold sm:px-5 sm:text-base">
                <ListTree className="size-5 text-primary" /> Cuentas con movimiento
                <span className="tabular rounded-full bg-foreground/8 px-2 py-0.5 text-xs">{mv.length}</span>
                <ChevronRight className="disclosure-arrow ml-auto size-4 text-muted" />
              </summary>
              <div className="max-h-44 divide-y divide-border overflow-y-auto border-t border-border">
                {mv.map((m) => (
                  <Link key={m.code} href={`?p=${period}&cuenta=${m.code}`} aria-current={m.code === selected ? "true" : undefined}
                    className={cn("flex items-center justify-between gap-3 px-4 py-2 text-sm transition-colors sm:px-5", m.code === selected ? "bg-primary/10 text-primary-soft-foreground shadow-[inset_3px_0_0_var(--primary)]" : "hover:bg-surface-2")}>
                    <span className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 sm:flex-nowrap">
                      <span className="tabular min-w-14 rounded-md border border-border bg-surface/50 px-2 py-0.5 text-center font-semibold">{m.code}</span>
                      <span className="line-clamp-2" title={m.name}>{m.name}</span>
                    </span>
                    <Amount value={m.debit - m.credit} kind="signed" className="shrink-0" />
                  </Link>
                ))}
              </div>
            </details>
          </Card>
          {detail && (
            <Card className="overflow-hidden">
              <CardHeader
                title={<><span className="tabular mr-2 text-primary">{selected}</span>{name}</>}
                description={<>Saldo inicial <span className="tabular">{formatMoney(detail.openingBalance)}</span></>}
                action={
                  <div className="sm:text-right">
                    <p className="text-[13px] text-muted">Saldo final</p>
                    <p className="tabular text-lg font-semibold text-primary">{formatMoney(detail.closingBalance)}</p>
                  </div>
                }
              />
              <Table className={`${styles.rows} ${styles.ledger}`}>
                <THead><tr><TH>Fecha / asiento</TH><TH>Glosa</TH><TH numeric className="text-num-debit">Debe</TH><TH numeric className="text-num-credit">Haber</TH><TH numeric>Saldo</TH></tr></THead>
                <TBody>
                  <tr className="text-muted"><TD colSpan={4}>Saldo inicial</TD><TD numeric><Amount value={detail.openingBalance} kind="muted" zero="0.00" /></TD></tr>
                  {detail.lines.map((l, i) => (
                    <TR key={i}>
                      <TD className="whitespace-nowrap"><ShortDate className="font-medium" value={l.date} /><p className="tabular text-[13px] text-muted">{l.period}-{String(l.number).padStart(4, "0")}</p></TD>
                      <TD className="min-w-40"><p className="leading-snug" title={l.description}>{l.description}</p></TD>
                      <TD numeric data-label="Debe">{l.debit ? <Amount value={l.debit} kind="debit" /> : ""}</TD>
                      <TD numeric data-label="Haber">{l.credit ? <Amount value={l.credit} kind="credit" /> : ""}</TD>
                      <TD numeric data-label="Saldo" className="md:bg-primary/5"><Amount value={l.balance} kind="total" zero="0.00" /></TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            </Card>
          )}
        </div>
      )}
    </>
  );
}
