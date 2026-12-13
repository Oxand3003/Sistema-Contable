import type { Cents } from "@/core/lib/money";

export interface LineInput {
  accountCode: string;
  debit: Cents;
  credit: Cents;
  costCenterId?: string | null;
  description?: string | null;
}

export type ValidationResult = { ok: true } | { ok: false; errors: string[] };

/** Reglas de partida doble que todo asiento debe cumplir antes de guardarse. */
export function validateEntry(lines: LineInput[]): ValidationResult {
  const errors: string[] = [];
  const active = lines.filter((l) => l.debit !== 0 || l.credit !== 0);
  if (active.length < 2) errors.push("El asiento necesita al menos dos líneas con importe.");
  active.forEach((l, i) => {
    if (!l.accountCode) errors.push(`Línea ${i + 1}: falta la cuenta.`);
    if (l.debit < 0 || l.credit < 0) errors.push(`Línea ${i + 1}: los importes no pueden ser negativos.`);
    if (l.debit > 0 && l.credit > 0) errors.push(`Línea ${i + 1}: una línea va al Debe o al Haber, no a ambos.`);
  });
  const debit = active.reduce((a, l) => a + l.debit, 0);
  const credit = active.reduce((a, l) => a + l.credit, 0);
  if (debit !== credit) errors.push(`El asiento no cuadra: Debe ${debit / 100} ≠ Haber ${credit / 100}.`);
  if (debit === 0) errors.push("El asiento no tiene importes.");
  return errors.length ? { ok: false, errors } : { ok: true };
}
