export type TaxRegime = "RER" | "RMT" | "RG";

export const REGIMES: Record<TaxRegime, { name: string; short: string }> = {
  RER: { name: "Régimen Especial de Renta", short: "Especial" },
  RMT: { name: "Régimen MYPE Tributario", short: "MYPE Tributario" },
  RG: { name: "Régimen General", short: "General" },
};

export type BookCode = "ventas" | "compras" | "diario" | "mayor" | "diario-simplificado" | "caja-bancos" | "inventarios";

/**
 * Libros obligatorios por régimen (RF09). Simplificación de la R.S. 234-2006/SUNAT:
 * - RER: Registro de Compras y de Ventas.
 * - RMT: hasta 300 UIT de ingresos → Ventas, Compras y Diario Simplificado;
 *        más de 300 UIT → contabilidad completa.
 * - RG:  hasta 300 UIT → Ventas, Compras, Diario Simplificado;
 *        más de 300 UIT → contabilidad completa.
 */
export function booksForRegime(regime: TaxRegime, annualIncomeUit = 0): BookCode[] {
  if (regime === "RER") return ["ventas", "compras"];
  if (annualIncomeUit <= 300) return ["ventas", "compras", "diario-simplificado"];
  return ["ventas", "compras", "diario", "mayor", "caja-bancos", "inventarios"];
}
