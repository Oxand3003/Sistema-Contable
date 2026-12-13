import { Calculator, CirclePercent, Landmark, SlidersHorizontal } from "lucide-react";
import { companyPage } from "@/core/tenancy/page";
import { Card, CardBody, CardHeader, PageHeader } from "@/components/ui/card";
import { PeriodPicker } from "@/components/layout/period-picker";
import { AdjustmentsForm } from "@/components/accounting/adjustments-form";
import { Alert } from "@/components/ui/form";
import { centsToDecimal, formatMoney } from "@/core/lib/money";
import { periodLabel } from "@/core/lib/period";
import { cn } from "@/core/lib/cn";
import { liquidation } from "@/modules/taxes/service";
import { REGIMES } from "@/modules/companies/domain/regimes";

/** Liquidación mensual: IGV, renta, percepciones, retenciones y saldos a favor (RF04). */
export default async function TaxesPage(props: { params: Promise<{ companyId: string }>; searchParams: Promise<Record<string, string>> }) {
  const { company, period, search } = await companyPage(props.params, props.searchParams);
  const coef = typeof search.coef === "string" ? Number(search.coef) / 100 : undefined;
  const { result: r, adjustments: a } = await liquidation(company, period, coef);

  return (
    <>
      <PageHeader title="Liquidación de impuestos" description={`${periodLabel(period)} · ${REGIMES[company.taxRegime].name}`} actions={<PeriodPicker period={period} />} />
      <div className="space-y-5">
        <section className="tax-summary flex flex-wrap items-center justify-between gap-6 rounded-[22px] border p-5 text-white sm:p-7" aria-label="Total del periodo">
          <div className="flex min-w-0 items-center gap-3 sm:gap-5">
            <div className="relative grid size-14 shrink-0 place-items-center sm:size-24">
              <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" fill="none" strokeWidth="9" aria-hidden>
                <circle cx="50" cy="50" r="44" stroke={r.totalPayable ? "#ffd596" : "#ffffff33"} />
                {r.totalPayable > 0 && (
                  <circle cx="50" cy="50" r="44" stroke="#78eed2" pathLength={r.totalPayable} strokeDasharray={`${r.igv.payable} ${r.ir.payable}`} />
                )}
              </svg>
              <Landmark className="size-5 sm:size-7" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-medium text-white/85">Total a pagar<span className="hidden sm:inline"> · {periodLabel(period)}</span></h2>
              <p className="tabular mt-1 text-2xl font-semibold tracking-[-0.045em] wrap-anywhere sm:text-[2.55rem]">{formatMoney(r.totalPayable)}</p>
            </div>
          </div>
          <dl className="flex min-w-0 grow basis-full flex-wrap justify-between gap-x-3 gap-y-3 rounded-2xl border border-white/20 bg-white/10 px-3 py-4 sm:px-5 shadow-[inset_0_1px_1px_#fff2] backdrop-blur-xl sm:max-w-md sm:basis-80">
            <div>
              <dt className="flex items-center gap-2 text-sm"><span className="size-2.5 rounded-full bg-[#78eed2]" />IGV</dt>
              <dd className="tabular mt-1 text-base font-semibold sm:text-lg">{formatMoney(r.igv.payable)}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-2 text-sm"><span className="size-2.5 rounded-full bg-[#ffd596]" />Renta</dt>
              <dd className="tabular mt-1 text-base font-semibold sm:text-lg">{formatMoney(r.ir.payable)}</dd>
            </div>
          </dl>
        </section>

        <Card className="overflow-hidden">
          <CardHeader icon={<Calculator />} title="Cálculo del IGV" action={<TaxAmount label="IGV por pagar" value={r.igv.payable} />} />
          <Lines rows={[
            ["IGV de ventas (débito fiscal)", r.igv.igvDebit],
            ["IGV de compras (crédito fiscal)", -r.igv.igvCredit],
            ["Saldo a favor del mes anterior", -r.igv.priorCredit],
            ["Percepciones", -r.igv.perceptions],
            ["Retenciones", -r.igv.retentions],
          ]} />
          {(r.igv.carryForward > 0 || r.igv.unusedPerceptions > 0 || r.igv.unusedRetentions > 0) && (
            <div className="border-t border-border bg-primary-soft px-5 py-3 text-sm text-primary-soft-foreground">
              Para el siguiente mes: saldo a favor {formatMoney(r.igv.carryForward)} · percepciones {formatMoney(r.igv.unusedPerceptions)} · retenciones {formatMoney(r.igv.unusedRetentions)}
            </div>
          )}
        </Card>

        <Card className="overflow-hidden">
          <CardHeader icon={<CirclePercent />} title="Impuesto a la renta" description={r.ir.rule} action={<TaxAmount label="Renta por pagar" value={r.ir.payable} />} />
          <Lines rows={[
            ["Ingresos netos del mes", r.ir.netIncome],
            [`Tasa aplicada: ${(r.ir.rate * 100).toFixed(2)}%`, r.ir.computed],
            ["Saldo a favor de renta", -r.ir.priorCredit],
          ]} />
        </Card>

        <Card>
          <CardHeader icon={<SlidersHorizontal />} title="Ajustes del periodo" description="Saldos a favor, percepciones y retenciones en soles." />
          <CardBody>
            <AdjustmentsForm companyId={company.id} period={period} values={{
              perceptions: centsToDecimal(a.perceptions), retentions: centsToDecimal(a.retentions),
              priorIgvCredit: centsToDecimal(a.priorIgvCredit), priorIrCredit: centsToDecimal(a.priorIrCredit),
            }} />
          </CardBody>
        </Card>
        <Alert tone="info">Es un cálculo de apoyo para el PDT 621. Revísalo antes de declarar. El ITAN y el coeficiente del Régimen General todavía no se pueden configurar aquí.</Alert>
      </div>
    </>
  );
}

function Lines({ rows }: { rows: [string, number][] }) {
  return (
    <dl className="px-4 py-1 sm:px-5">
      {rows.map(([k, v], i) => (i < 2 || v !== 0) && (
        <div key={k} className="flex items-baseline justify-between gap-x-3 border-b border-dashed border-border py-3 text-sm last:border-0">
          <dt className="text-muted">{k}</dt>
          <dd className={cn("tabular ml-auto font-medium whitespace-nowrap", v < 0 ? "text-num-positive" : v > 0 ? "text-foreground" : "text-muted")}>
            {v === 0 ? "—" : v < 0 ? `− ${formatMoney(-v)}` : formatMoney(v)}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function TaxAmount({ label, value }: { label: string; value: number }) {
  return (
    <div className="ml-auto flex flex-wrap items-baseline justify-end gap-x-3">
      <span className="text-[13px] font-medium text-muted">{label}</span>
      <span className="tabular text-lg font-semibold tracking-tight text-primary">{formatMoney(value)}</span>
    </div>
  );
}
