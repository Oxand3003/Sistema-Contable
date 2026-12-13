import { applyRate, type Cents } from "@/core/lib/money";
import type { TaxRegime } from "@/modules/companies/domain/regimes";
import { IR_MONTHLY_RATES, ITAN, uitFor } from "./params";

export interface LiquidationInput {
  regime: TaxRegime;
  year: number;
  /** Ventas gravadas del mes (base imponible neta de notas de crédito). */
  salesBase: Cents;
  salesIgv: Cents;
  salesNonTaxed: Cents;
  purchasesBase: Cents;
  purchasesIgv: Cents;
  /** Ingresos netos acumulados del año hasta el mes anterior (para el tope de 300 UIT del RMT). */
  ytdIncomeBefore: Cents;
  perceptions: Cents;
  retentions: Cents;
  priorIgvCredit: Cents;
  priorIrCredit: Cents;
  /** Coeficiente del Régimen General (si el contribuyente lo tiene), p. ej. 0.0213. */
  coefficient?: number;
}

/** Liquidación mensual de IGV e Impuesto a la Renta (RF04). */
export function monthlyLiquidation(i: LiquidationInput) {
  const igvDebit = i.salesIgv;
  const igvCredit = i.purchasesIgv;
  const igvResult = igvDebit - igvCredit - i.priorIgvCredit;
  const igvAfterCredit = Math.max(igvResult, 0);
  const igvAfterPerceptions = Math.max(igvAfterCredit - i.perceptions, 0);
  const igvPayable = Math.max(igvAfterPerceptions - i.retentions, 0);
  const igvCarryForward = Math.max(-igvResult, 0);
  const unusedPerceptions = Math.max(i.perceptions - igvAfterCredit, 0);
  const unusedRetentions = Math.max(i.retentions - igvAfterPerceptions, 0);

  const netIncome = i.salesBase + i.salesNonTaxed;
  const uit300 = 300 * uitFor(i.year) * 100;
  let irRate: number;
  let irRule: string;
  switch (i.regime) {
    case "RER":
      irRate = IR_MONTHLY_RATES.RER;
      irRule = "Cuota de 1.5% de los ingresos netos (Régimen Especial).";
      break;
    case "RMT":
      if (i.ytdIncomeBefore + netIncome <= uit300) {
        irRate = IR_MONTHLY_RATES.RMT_UP_TO_300_UIT;
        irRule = "1% de los ingresos netos (RMT, ingresos anuales hasta 300 UIT).";
      } else {
        irRate = Math.max(IR_MONTHLY_RATES.RMT_OVER_300_UIT, i.coefficient ?? 0);
        irRule = "Mayor entre 1.5% y el coeficiente (RMT, ingresos sobre 300 UIT).";
      }
      break;
    default:
      irRate = Math.max(IR_MONTHLY_RATES.RG, i.coefficient ?? 0);
      irRule = "Mayor entre 1.5% y el coeficiente (Régimen General).";
  }
  const irComputed = applyRate(netIncome, irRate);
  const irPayable = Math.max(irComputed - i.priorIrCredit, 0);
  const irCarryForward = Math.max(i.priorIrCredit - irComputed, 0);

  return {
    igv: { igvDebit, igvCredit, priorCredit: i.priorIgvCredit, perceptions: i.perceptions, retentions: i.retentions, payable: igvPayable, carryForward: igvCarryForward, unusedPerceptions, unusedRetentions },
    ir: { netIncome, rate: irRate, rule: irRule, computed: irComputed, priorCredit: i.priorIrCredit, payable: irPayable, carryForward: irCarryForward },
    totalPayable: igvPayable + irPayable,
  };
}

/** ITAN anual: 0.4% del exceso de S/ 1 millón de activos netos (RF04). No aplica a RER ni RMT pequeñas en la práctica; se informa igual. */
export function itan(netAssets: Cents) {
  const base = Math.max(netAssets - ITAN.exemptCents, 0);
  const annual = applyRate(base, ITAN.rate);
  return { base, annual, installment: Math.round(annual / 9) };
}
