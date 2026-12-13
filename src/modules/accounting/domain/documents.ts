import { applyRate, type Cents } from "@/core/lib/money";
import type { LineInput } from "./journal";

import { IGV_RATE } from "@/modules/taxes/domain/params";

export { IGV_RATE };

export const DOC_TYPES: Record<string, { name: string; sign: 1 | -1 }> = {
  "01": { name: "Factura", sign: 1 },
  "03": { name: "Boleta de venta", sign: 1 },
  "07": { name: "Nota de crédito", sign: -1 },
  "08": { name: "Nota de débito", sign: 1 },
  "12": { name: "Ticket", sign: 1 },
  "14": { name: "Recibo de servicios públicos", sign: 1 },
};

export interface Amounts {
  taxableBase: Cents;
  igv: Cents;
  nonTaxed: Cents;
  total: Cents;
}

/** Calcula IGV y total a partir de la base imponible. */
export function amountsFromBase(taxableBase: Cents, nonTaxed: Cents = 0, rate = IGV_RATE): Amounts {
  const igv = applyRate(taxableBase, rate);
  return { taxableBase, igv, nonTaxed, total: taxableBase + igv + nonTaxed };
}

/** Desglosa un total que ya incluye IGV (caso típico de boletas). */
export function amountsFromTotal(totalWithIgv: Cents, rate = IGV_RATE): Amounts {
  const taxableBase = Math.round(totalWithIgv / (1 + rate));
  return { taxableBase, igv: totalWithIgv - taxableBase, nonTaxed: 0, total: totalWithIgv };
}

export interface PostingRule {
  baseAccountCode: string;
  igvAccountCode: string;
  counterpartAccountCode: string;
}

/**
 * Genera las líneas del asiento automático de un comprobante (RF01).
 * Venta:  12 Debe total / 40 Haber IGV / 70 Haber base.
 * Compra: 60-63 Debe base / 40 Debe IGV / 42 Haber total.
 * Las notas de crédito invierten el sentido.
 */
export function buildDocumentLines(
  kind: "sale" | "purchase",
  docType: string,
  amounts: Amounts,
  rule: PostingRule,
  opts: { baseAccountCode?: string; costCenterId?: string | null } = {},
): LineInput[] {
  const sign = DOC_TYPES[docType]?.sign ?? 1;
  const base = opts.baseAccountCode || rule.baseAccountCode;
  const gross = amounts.taxableBase + amounts.nonTaxed;
  const side = (amount: Cents, debitSide: boolean): Pick<LineInput, "debit" | "credit"> => {
    const isDebit = sign === 1 ? debitSide : !debitSide;
    return isDebit ? { debit: amount, credit: 0 } : { debit: 0, credit: amount };
  };
  const lines: LineInput[] =
    kind === "sale"
      ? [
          { accountCode: rule.counterpartAccountCode, ...side(amounts.total, true) },
          { accountCode: rule.igvAccountCode, ...side(amounts.igv, false) },
          { accountCode: base, ...side(gross, false), costCenterId: opts.costCenterId },
        ]
      : [
          { accountCode: base, ...side(gross, true), costCenterId: opts.costCenterId },
          { accountCode: rule.igvAccountCode, ...side(amounts.igv, true) },
          { accountCode: rule.counterpartAccountCode, ...side(amounts.total, false) },
        ];
  return lines.filter((l) => l.debit !== 0 || l.credit !== 0);
}
