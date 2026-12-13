import { BookOpen, Download, Plus, Trash2 } from "lucide-react";
import styles from "@/components/accounting/accounting-tables.module.css";
import { companyPage } from "@/core/tenancy/page";
import { Badge, Card, EmptyState, PageHeader } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { PeriodPicker } from "@/components/layout/period-picker";
import { formatMoney } from "@/core/lib/money";
import { ShortDate } from "@/components/ui/short-date";
import { Amount } from "@/components/ui/amount";
import { periodLabel } from "@/core/lib/period";
import { listEntries } from "@/modules/accounting/service";
import { deleteEntryAction } from "../actions";

const SOURCE = { manual: "Manual", sale: "Venta", purchase: "Compra", opening: "Apertura", closing: "Cierre", import: "Importado" } as const;

export default async function JournalPage(props: { params: Promise<{ companyId: string }>; searchParams: Promise<Record<string, string>> }) {
  const { company, period, base, ctx } = await companyPage(props.params, props.searchParams);
  const entries = await listEntries(company, period);
  const totals = entries.reduce((t, e) => t + e.lines.reduce((a, l) => a + l.debit, 0), 0);
  const canDelete = ctx.role !== "assistant";

  return (
    <>
      <PageHeader
        title="Libro Diario"
        description={<>{entries.length} {entries.length === 1 ? "asiento" : "asientos"} en {periodLabel(period)} · Total movido <span className="tabular font-semibold whitespace-nowrap text-foreground">{formatMoney(totals)}</span></>}
        actions={<>
          <PeriodPicker period={period} />
          <ButtonLink href={`${base}/exportar/diario?p=${period}`} variant="secondary" prefetch={false}><Download className="size-4" /> Excel</ButtonLink>
          <ButtonLink href={`${base}/asientos/nuevo`}><Plus className="size-4" /> Asiento manual</ButtonLink>
        </>}
      />
      {entries.length === 0 ? (
        <Card><EmptyState icon={<BookOpen className="size-6" />} title="Sin asientos en este periodo" description="Los asientos de compras y ventas aparecen aquí automáticamente." /></Card>
      ) : (
        <div className="space-y-4">
          {entries.map((e) => (
            <Card key={e.id} className="overflow-hidden">
              <div className="panel-heading flex flex-wrap items-start justify-between gap-2 border-b border-border bg-primary/5 px-4 py-3 sm:items-center sm:px-5">
                <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="tabular rounded-lg border border-primary/15 bg-surface/55 px-2.5 py-1 text-[13px] font-semibold text-primary shadow-[inset_0_1px_var(--shine)]">{e.period}-{String(e.number).padStart(4, "0")}</span>
                  <ShortDate value={e.date} className="text-sm text-muted" />
                  <p className="text-sm font-medium wrap-anywhere sm:basis-64 sm:grow" title={e.description}>{e.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={e.source === "manual" ? "neutral" : e.source === "sale" ? "primary" : "accent"}>{SOURCE[e.source]}</Badge>
                  {canDelete && (
                    <form action={deleteEntryAction.bind(null, company.id, e.id)}>
                      <button className="grid size-10 cursor-pointer place-items-center rounded-xl text-muted hover:bg-danger-soft hover:text-danger" title="Eliminar asiento" aria-label="Eliminar asiento"><Trash2 className="size-4" /></button>
                    </form>
                  )}
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className={`${styles.rows} ${styles.journal} w-full text-sm`}>
                  <thead className="sheet-head text-[13px] text-muted">
                    <tr><th className="px-4 py-2 text-left font-semibold">Cuenta</th><th className="px-3 py-2 text-left font-semibold">Denominación</th><th className="px-4 py-2 text-right font-semibold text-num-debit">Debe</th><th className="px-4 py-2 text-right font-semibold text-num-credit">Haber</th></tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {e.lines.map((l, i) => (
                      <tr key={i} className="hover:bg-primary-soft/60">
                        <td className="tabular w-32 px-4 py-2.5"><span className="rounded-md border border-border/75 bg-surface/50 px-2 py-1 font-semibold">{l.code}</span></td>
                        <td className={`py-3 pr-3 ${l.credit ? "pl-8" : "pl-3"}`}>{l.name}{l.costCenter && <span className="ml-2 rounded-md bg-surface-2 px-1.5 py-0.5 text-xs text-muted">CC {l.costCenter}</span>}</td>
                        <td className="w-44 px-4 py-2.5 text-right" data-label="Debe">{l.debit ? <Amount value={l.debit} kind="debit" /> : ""}</td>
                        <td className="w-44 px-4 py-2.5 text-right" data-label="Haber">{l.credit ? <Amount value={l.credit} kind="credit" /> : ""}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
