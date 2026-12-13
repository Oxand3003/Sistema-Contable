import { BookOpen, Download, Plus, Trash2 } from "lucide-react";
import { companyPage } from "@/core/tenancy/page";
import { Badge, Card, EmptyState, PageHeader } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { PeriodPicker } from "@/components/layout/period-picker";
import { formatMoney } from "@/core/lib/money";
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
        description={`${entries.length} asiento(s) en ${periodLabel(period)} · Total movido ${formatMoney(totals)}`}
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
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface-2/50 px-6 py-4">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <span className="tabular rounded-lg bg-surface px-2.5 py-1 text-[13px] font-semibold shadow-sm">{e.period}-{String(e.number).padStart(4, "0")}</span>
                  <span className="tabular text-sm text-muted">{e.date}</span>
                  <p className="line-clamp-2 text-[15px] font-medium" title={e.description}>{e.description}</p>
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
              <table className="w-full text-[14.5px]">
                <thead className="text-[11.5px] tracking-wider text-muted uppercase">
                  <tr><th className="px-6 pt-3 pb-1 text-left font-semibold">Cuenta</th><th className="pt-3 pb-1 text-left font-semibold">Denominación</th><th className="px-6 pt-3 pb-1 text-right font-semibold text-num-debit">Debe</th><th className="px-6 pt-3 pb-1 text-right font-semibold text-num-credit">Haber</th></tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {e.lines.map((l, i) => (
                    <tr key={i}>
                      <td className="tabular w-32 px-6 py-3 font-semibold">{l.code}</td>
                      <td className={`py-3 ${l.credit ? "pl-8" : ""}`}>{l.name}{l.costCenter && <span className="ml-2 rounded-md bg-surface-2 px-1.5 py-0.5 text-xs text-muted">CC {l.costCenter}</span>}</td>
                      <td className="w-44 px-6 py-3 text-right">{l.debit ? <Amount value={l.debit} kind="debit" /> : ""}</td>
                      <td className="w-44 px-6 py-3 text-right">{l.credit ? <Amount value={l.credit} kind="credit" /> : ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
