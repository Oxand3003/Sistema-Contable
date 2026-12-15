import styles from "./accounting-tables.module.css";
import { ArrowDownLeft, ArrowUpRight, Download, Plus, Receipt, Trash2 } from "lucide-react";
import { Card, EmptyState, PageHeader } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { Table, TBody, TD, TH, THead, TR, TotalTR } from "@/components/ui/table";
import { ReceiptPreview } from "./receipt-preview";
import { Amount } from "@/components/ui/amount";
import { PeriodPicker } from "@/components/layout/period-picker";
import { formatMoney, toCents } from "@/core/lib/money";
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

  const sale = kind === "sale";
  const showNonTaxed = docs.some((doc) => toCents(doc.nonTaxed) !== 0);
  const breakdown = [
    { label: "Base imponible", value: totals.base, color: sale ? "bg-chart-1" : "bg-num-debit" },
    { label: "IGV", value: totals.igv, color: "bg-chart-2" },
    ...(showNonTaxed ? [{ label: "No gravado", value: totals.nonTaxed, color: "bg-muted" }] : []),
  ];

  return (
    <>
      <PageHeader
        title={kind === "sale" ? "Registro de Ventas" : "Registro de Compras"}
        description={`${company.businessName} · ${periodLabel(period)}`}
        actions={<>
          <PeriodPicker period={period} />
          <ButtonLink href={`${base}/exportar/${slug}?p=${period}`} variant="secondary" prefetch={false}><Download className="size-4" /> Excel</ButtonLink>
          <ButtonLink href={`${base}/${slug}/nuevo`}><Plus className="size-4" /> Registrar {kind === "sale" ? "venta" : "compra"}</ButtonLink>
        </>}
      />
      <Card className={`overflow-hidden ${styles.register}`} data-kind={kind}>
        {docs.length === 0 ? (
          <EmptyState icon={<Receipt className="size-6" />} title="Sin comprobantes en este periodo" description="Registra el primero o cambia de mes con el selector de periodo." />
        ) : (
          <>
            <div className={styles.summary}>
              <div className="flex min-w-0 items-center gap-3.5">
                <span className={styles.direction}>
                  {sale ? <ArrowUpRight /> : <ArrowDownLeft />}
                </span>
                <div className="min-w-0">
                  <p className="mb-1 text-sm font-medium text-muted">{sale ? "Ventas" : "Compras"} con impuestos</p>
                  <p className="metric">{formatMoney(totals.total)}</p>
                </div>
              </div>
              <div className="min-w-0">
                <dl className="flex flex-wrap justify-between gap-x-5 gap-y-2">
                  {breakdown.map((item) => (
                    <div key={item.label}>
                      <dt className="flex items-center gap-2 text-[13px] text-muted"><span className={`size-2.5 rounded-full ${item.color}`} />{item.label}</dt>
                      <dd className="tabular mt-1 font-semibold">{formatMoney(item.value)}</dd>
                    </div>
                  ))}
                </dl>
                {totals.total > 0 && breakdown.every((item) => item.value >= 0) && (
                  <div aria-hidden className="mt-3 flex h-2 overflow-hidden rounded-full">
                    {breakdown.map((item) => <span key={item.label} className={item.color} style={{ flexGrow: item.value }} />)}
                  </div>
                )}
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 sm:px-6">
              <h2 className="flex items-center gap-2 text-[15px] font-semibold">
                Comprobantes <span className="tabular rounded-full bg-foreground/8 px-2 py-0.5 text-xs">{docs.length}</span>
              </h2>
              <label className="flex cursor-pointer items-center gap-2 text-[13px] font-medium text-muted print:hidden">
                <input className={styles.compact} type="checkbox" role="switch" /> Vista compacta
              </label>
            </div>
            <Table className={`${styles.rows} ${styles.documents}`} aria-label={sale ? "Ventas" : "Compras"}>
              <THead>
                <tr>
                  <TH>Comprobante</TH><TH>{kind === "sale" ? "Cliente" : "Proveedor"}</TH>
                  <TH numeric className={styles.tax}>Base imponible</TH><TH numeric className={styles.tax}>IGV</TH>
                  {showNonTaxed && <TH numeric className={styles.tax}>No gravado</TH>}<TH numeric>Total (S/)</TH><TH className="w-14" aria-label="Acciones" />
                </tr>
              </THead>
              <TBody>
                {docs.map((d) => (
                  <TR key={d.id}>
                    <TD className="whitespace-nowrap">
                      <ReceiptPreview
                        number={`${d.series}-${d.number}`} type={DOC_TYPES[d.docType]?.name ?? "Comprobante"} date={d.issueDate}
                        party={d.counterpartyName} identity={d.counterpartyDoc}
                        amounts={[
                          ["Base imponible", formatMoney(sign(d) * toCents(d.taxableBase))],
                          ["IGV", formatMoney(sign(d) * toCents(d.igv))],
                          ["No gravado", formatMoney(sign(d) * toCents(d.nonTaxed))],
                        ]}
                        total={formatMoney(sign(d) * toCents(d.total))}
                      />
                    </TD>
                    <TD className="min-w-56">
                      <p className="leading-snug font-medium wrap-anywhere" title={d.counterpartyName}>{d.counterpartyName}</p>
                      <p className={`tabular mt-0.5 text-[13px] text-muted ${styles.tax}`}>{d.counterpartyDoc}</p>
                    </TD>
                    <TD numeric data-label="Base imponible"><Amount value={sign(d) * toCents(d.taxableBase)} /></TD>
                    <TD numeric data-label="IGV"><Amount value={sign(d) * toCents(d.igv)} kind={kind === "sale" ? "credit" : "debit"} /></TD>
                    {showNonTaxed && <TD numeric data-label="No gravado"><Amount value={sign(d) * toCents(d.nonTaxed)} kind="muted" /></TD>}
                    <TD numeric data-label="Total" className={styles.finalAmount}><Amount value={sign(d) * toCents(d.total)} kind="total" /></TD>
                    <TD>
                      <form action={deleteDocumentAction.bind(null, company.id, d.id)}>
                        <button className="grid size-10 cursor-pointer place-items-center rounded-xl text-muted hover:bg-danger-soft hover:text-danger" title="Eliminar comprobante y su asiento" aria-label="Eliminar">
                          <Trash2 className="size-4" />
                        </button>
                      </form>
                    </TD>
                  </TR>
                ))}
                <TotalTR className={docs.length <= 5 ? styles.printTotal : undefined}>
                  <TD colSpan={2}>Totales del periodo</TD>
                  <TD numeric data-label="Base imponible"><Amount value={totals.base} kind="total" /></TD>
                  <TD numeric data-label="IGV"><Amount value={totals.igv} kind={kind === "sale" ? "credit" : "debit"} className="font-semibold" /></TD>
                  {showNonTaxed && <TD numeric data-label="No gravado"><Amount value={totals.nonTaxed} kind="total" /></TD>}
                  <TD numeric data-label="Total" className={styles.finalAmount}><Amount value={totals.total} kind="total" symbol className="text-base" /></TD>
                  <TD />
                </TotalTR>
              </TBody>
            </Table>
          </>
        )}
      </Card>
    </>
  );
}
