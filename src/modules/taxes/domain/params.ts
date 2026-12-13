/**
 * Parámetros tributarios por año. Actualízalos cada enero.
 * UIT 2026: S/ 5,500 (D.S. 301-2025-EF).
 */
export const UIT_BY_YEAR: Record<number, number> = { 2024: 5150, 2025: 5350, 2026: 5500 };

export function uitFor(year: number): number {
  return UIT_BY_YEAR[year] ?? UIT_BY_YEAR[Math.max(...Object.keys(UIT_BY_YEAR).map(Number))];
}

/** 16% de IGV + 2% de IPM. */
export const IGV_RATE = 0.18;
/** Tasas de pago a cuenta mensual del Impuesto a la Renta. */
export const IR_MONTHLY_RATES = {
  RER: 0.015, // cuota mensual del Régimen Especial
  RMT_UP_TO_300_UIT: 0.01,
  RMT_OVER_300_UIT: 0.015, // o coeficiente, el mayor
  RG: 0.015, // o coeficiente, el mayor
};
/** ITAN: 0.4% sobre el exceso de S/ 1,000,000 de activos netos (RF04). */
export const ITAN = { exemptCents: 100_000_000, rate: 0.004 };
