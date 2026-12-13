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
      <div className="grid gap-6 xl:grid-cols-[1fr_400px]">
        <div className="space-y-6">
          <Card className="overflow-hidden">
            <CardHeader title="IGV" description="Débito fiscal (ventas) menos crédito fiscal (compras)" />
            <Lines rows={[
              ["IGV de ventas (débito fiscal)", r.igv.igvDebit],
              ["IGV de compras (crédito fiscal)", -r.igv.igvCredit],
              ["Saldo a favor del mes anterior", -r.igv.priorCredit],
              ["Percepciones", -r.igv.perceptions],
              ["Retenciones", -r.igv.retentions],
            ]} />
            <Total label="IGV por pagar" value={r.igv.payable} />
            {(r.igv.carryForward > 0 || r.igv.unusedPerceptions > 0 || r.igv.unusedRetentions > 0) && (
              <div className="border-t border-border px-6 py-3.5 text-sm text-muted">
                Para el siguiente mes: saldo a favor {formatMoney(r.igv.carryForward)} · percepciones {formatMoney(r.igv.unusedPerceptions)} · retenciones {formatMoney(r.igv.unusedRetentions)}
              </div>
            )}
          </Card>
          <Card className="overflow-hidden">
            <CardHeader title="Impuesto a la Renta: pago a cuenta" description={r.ir.rule} />
            <Lines rows={[
              ["Ingresos netos del mes", r.ir.netIncome],
              [`Tasa aplicada: ${(r.ir.rate * 100).toFixed(2)}%`, r.ir.computed],
              ["Saldo a favor de renta", -r.ir.priorCredit],
            ]} />
            <Total label="Renta por pagar" value={r.ir.payable} />
          </Card>
        </div>
        <div className="space-y-6">
          <Card className="border-transparent bg-primary p-7 text-primary-foreground">
            <p className="text-[15px] opacity-90">Total a pagar en {periodLabel(period)}</p>
            <p className="tabular mt-2 text-4xl font-semibold tracking-tight">{formatMoney(r.totalPayable)}</p>
            <p className="mt-3 text-[15px] opacity-90">IGV {formatMoney(r.igv.payable)} + Renta {formatMoney(r.ir.payable)}</p>
          </Card>
          <Card>
            <CardHeader title="Ajustes del periodo" description="Datos que no salen de los comprobantes" />
            <CardBody>
              <AdjustmentsForm companyId={company.id} period={period} values={{
                perceptions: centsToDecimal(a.perceptions), retentions: centsToDecimal(a.retentions),
                priorIgvCredit: centsToDecimal(a.priorIgvCredit), priorIrCredit: centsToDecimal(a.priorIrCredit),
              }} />
            </CardBody>
          </Card>
          <Alert tone="info">Es un cálculo de apoyo para el PDT 621; revísalo antes de declarar. El ITAN y el coeficiente del Régimen General todavía no se pueden configurar aquí.</Alert>
        </div>
      </div>
    </>
  );
}

function Lines({ rows }: { rows: [string, number][] }) {
  return (
    <div className="divide-y divide-border">
      {rows.map(([k, v]) => (
        <div key={k} className="flex items-baseline justify-between gap-4 px-6 py-3 text-[15px]">
          <span className="text-muted">{k}</span>
          <span className={cn("tabular font-medium", v < 0 ? "text-num-positive" : v > 0 ? "text-foreground" : "text-muted/60")}>
            {v === 0 ? "—" : v < 0 ? `− ${formatMoney(-v)}` : formatMoney(v)}
          </span>
        </div>
      ))}
    </div>
  );
}
function Total({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-baseline justify-between border-t-2 border-border bg-surface-2 px-6 py-4 text-lg font-semibold">
      <span>{label}</span><span className="tabular">{formatMoney(value)}</span>
    </div>
  );
}
