/** Validación de RUC peruano (11 dígitos con dígito verificador módulo 11). */
const WEIGHTS = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];

export function isValidRuc(ruc: string): boolean {
  if (!/^(10|15|16|17|20)\d{9}$/.test(ruc)) return false;
  const total = WEIGHTS.reduce((acc, w, i) => acc + w * Number(ruc[i]), 0);
  let check = 11 - (total % 11);
  if (check === 10) check = 0;
  if (check === 11) check = 1;
  return check === Number(ruc[10]);
}

/** El último dígito del RUC fija la fecha de vencimiento mensual ante SUNAT (RF30). */
export function rucLastDigit(ruc: string): number {
  return Number(ruc[ruc.length - 1]);
}

export function sortByRucDigit<T extends { ruc: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => rucLastDigit(a.ruc) - rucLastDigit(b.ruc) || a.ruc.localeCompare(b.ruc));
}
