import { Download, Plus, Receipt, Trash2 } from "lucide-react";
import { Card, EmptyState, PageHeader } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { Table, TBody, TD, TH, THead, TR, TotalTR } from "@/components/ui/table";
import { Amount } from "@/components/ui/amount";
import { PeriodPicker } from "@/components/layout/period-picker";
import { toCents } from "@/core/lib/money";
import { periodLabel } from "@/core/lib/period";
import type { Company } from "@/core/tenancy/companies";
import { listDocuments } from "@/modules/accounting/service";
import { DOC_TYPES } from "@/modules/accounting/domain/documents";
import { deleteDocumentAction } from "@/app/panel/e/[companyId]/actions";

/** Registro de Ventas / Registro de Compras del periodo (RF07). */
export async function DocumentsPage({ company, period, kind }: { company: Company; period: string; kind: "sale" | "purchase" }) {
  const docs = await listDocuments(company, kind, period);
  const base = `/panel/e/${company.id}`;
  const slug = kind === "sale" ? "ventas" : "compras";
  const sign = (d: (typeof docs)[number]) => DOC_TYPES[d.docType]?.sign ?? 1;
  const totals = docs.reduce(
    (t, d) => ({
      base: t.base + sign(d) * toCents(d.taxableBase),
      igv: t.igv + sign(d) * toCents(d.igv),
      nonTaxed: t.nonTaxed + sign(d) * toCents(d.nonTaxed),
      total: t.total + sign(d) * toCents(d.total),
    }),
    { base: 0, igv: 0, nonTaxed: 0, total: 0 },
  );

  return (
    <>
      <PageHeader
        title={kind === "sale" ? "Registro de Ventas" : "Registro de Compras"}
        description={`${docs.length} comprobante(s) en ${periodLabel(period)}. Cada uno tiene su asiento en el Libro Diario.`}
        actions={<>
          <PeriodPicker period={period} />
          <ButtonLink href={`${base}/exportar/${slug}?p=${period}`} variant="secondary" prefetch={false}><Download className="size-4" /> Excel</ButtonLink>
          <ButtonLink href={`${base}/${slug}/nuevo`}><Plus className="size-4" /> Registrar {kind === "sale" ? "venta" : "compra"}</ButtonLink>
        </>}
      />
      <Card className="overflow-hidden">
        {docs.length === 0 ? (
          <EmptyState icon={<Receipt className="size-6" />} title="Sin comprobantes en este periodo" description="Registra el primero o cambia de mes con el selector de periodo." />
        ) : (
          <Table>
            <THead>
              <tr>
                <TH>Comprobante</TH><TH>{kind === "sale" ? "Cliente" : "Proveedor"}</TH>
                <TH numeric>Base imponible</TH><TH numeric>IGV</TH><TH numeric>No gravado</TH><TH numeric>Total</TH><TH className="w-14" />
              </tr>
            </THead>
            <TBody>
              {docs.map((d) => (
                <TR key={d.id}>
                  <TD className="whitespace-nowrap">
                    <p className="tabular font-semibold">{d.series}-{d.number}</p>
                    <p className="mt-0.5 text-[13px] text-muted">{DOC_TYPES[d.docType]?.name} · <span className="tabular">{d.issueDate}</span></p>
                  </TD>
                  <TD className="min-w-56">
                    <p className="line-clamp-2 leading-snug" title={d.counterpartyName}>{d.counterpartyName}</p>
                    <p className="tabular mt-0.5 text-[13px] text-muted">{d.counterpartyDoc}</p>
                  </TD>
                  <TD numeric><Amount value={sign(d) * toCents(d.taxableBase)} /></TD>
                  <TD numeric><Amount value={sign(d) * toCents(d.igv)} kind={kind === "sale" ? "credit" : "debit"} /></TD>
                  <TD numeric><Amount value={sign(d) * toCents(d.nonTaxed)} kind="muted" /></TD>
                  <TD numeric><Amount value={sign(d) * toCents(d.total)} kind="total" /></TD>
                  <TD>
                    <form action={deleteDocumentAction.bind(null, company.id, d.id)}>
                      <button className="grid size-10 cursor-pointer place-items-center rounded-xl text-muted hover:bg-danger-soft hover:text-danger" title="Eliminar comprobante y su asiento" aria-label="Eliminar">
                        <Trash2 className="size-4" />
                      </button>
                    </form>
                  </TD>
                </TR>
              ))}
              <TotalTR>
                <TD colSpan={2}>Totales del periodo</TD>
                <TD numeric><Amount value={totals.base} kind="total" /></TD>
                <TD numeric><Amount value={totals.igv} kind={kind === "sale" ? "credit" : "debit"} className="font-semibold" /></TD>
                <TD numeric><Amount value={totals.nonTaxed} kind="total" /></TD>
                <TD numeric><Amount value={totals.total} kind="total" symbol className="text-base" /></TD>
                <TD />
              </TotalTR>
            </TBody>
          </Table>
        )}
      </Card>
    </>
  );
}
