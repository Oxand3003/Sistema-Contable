import Link from "next/link";
import { Download } from "lucide-react";
import { companyPage } from "@/core/tenancy/page";
import { Card, CardHeader, EmptyState, PageHeader } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { PeriodPicker } from "@/components/layout/period-picker";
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
        <div className="grid gap-6 xl:grid-cols-[340px_1fr]">
          <Card className="h-fit overflow-hidden">
            <CardHeader title="Cuentas con movimiento" />
            <div className="max-h-[32rem] divide-y divide-border overflow-y-auto">
              {mv.map((m) => (
                <Link key={m.code} href={`?p=${period}&cuenta=${m.code}`} className={cn("flex items-center justify-between gap-3 px-6 py-3 text-[14.5px] transition", m.code === selected ? "bg-primary-soft text-primary-soft-foreground shadow-[inset_3px_0_0_var(--primary)]" : "hover:bg-surface-2")}>
                  <span className="min-w-0"><span className="tabular block font-semibold">{m.code}</span><span className="line-clamp-1 text-[13px] text-muted" title={m.name}>{m.name}</span></span>
                  <Amount value={m.debit - m.credit} kind="signed" className="shrink-0 text-[13.5px]" />
                </Link>
              ))}
            </div>
          </Card>
          {detail && (
            <Card className="overflow-hidden">
              <CardHeader title={`${selected} · ${name}`} description={<>Saldo inicial {formatMoney(detail.openingBalance)} · Saldo final <strong className="text-foreground">{formatMoney(detail.closingBalance)}</strong></>} />
              <Table>
                <THead><tr><TH>Fecha / asiento</TH><TH>Glosa</TH><TH numeric className="text-num-debit">Debe</TH><TH numeric className="text-num-credit">Haber</TH><TH numeric>Saldo</TH></tr></THead>
                <TBody>
                  <tr className="text-muted"><TD colSpan={4}>Saldo inicial</TD><TD numeric><Amount value={detail.openingBalance} kind="muted" zero="0.00" /></TD></tr>
                  {detail.lines.map((l, i) => (
                    <TR key={i}>
                      <TD className="whitespace-nowrap"><p className="tabular">{l.date}</p><p className="tabular text-[13px] text-muted">{l.period}-{String(l.number).padStart(4, "0")}</p></TD>
                      <TD className="min-w-56"><p className="line-clamp-2 leading-snug" title={l.description}>{l.description}</p></TD>
                      <TD numeric>{l.debit ? <Amount value={l.debit} kind="debit" /> : ""}</TD>
                      <TD numeric>{l.credit ? <Amount value={l.credit} kind="credit" /> : ""}</TD>
                      <TD numeric><Amount value={l.balance} kind="total" zero="0.00" /></TD>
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
