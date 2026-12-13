/**
 * Dinero en céntimos enteros para evitar errores de coma flotante.
 * La base de datos guarda NUMERIC(16,2); el dominio trabaja en céntimos.
 */
export type Cents = number;

export function toCents(value: string | number | null | undefined): Cents {
  if (value === null || value === undefined || value === "") return 0;
  const s = typeof value === "number" ? value.toFixed(2) : value.trim().replace(/,/g, "");
  if (!/^-?\d+(\.\d+)?$/.test(s)) throw new Error(`Importe inválido: ${value}`);
  const negative = s.startsWith("-");
  const [int, dec = ""] = s.replace("-", "").split(".");
  // Redondeo half-up al segundo decimal.
  const frac = (dec + "000").slice(0, 3);
  let cents = Number(int) * 100 + Number(frac.slice(0, 2));
  if (Number(frac[2]) >= 5) cents += 1;
  return negative ? -cents : cents;
}

/** Céntimos → texto decimal "1234.50" (formato de BD). */
export function centsToDecimal(cents: Cents): string {
  const negative = cents < 0;
  const abs = Math.abs(cents);
  const s = `${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, "0")}`;
  return negative ? `-${s}` : s;
}

const pen = new Intl.NumberFormat("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Formato para pantalla: "S/ 1,234.50". */
export function formatMoney(cents: Cents, { symbol = true } = {}): string {
  const s = pen.format(cents === 0 ? 0 : cents / 100);
  return symbol ? `S/ ${s}` : s;
}

/** Multiplica un importe por una tasa (p. ej. 0.18) con redondeo half-up. */
export function applyRate(cents: Cents, rate: number): Cents {
  const raw = cents * rate;
  return Math.sign(raw) * Math.round(Math.abs(raw) + 1e-9);
}

export function sum(values: Cents[]): Cents {
  return values.reduce((a, b) => a + b, 0);
}
