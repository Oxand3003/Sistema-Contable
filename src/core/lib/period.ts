/** Periodo contable en formato AAAAMM (como en PLE/SIRE). */
export type Period = string;

const MONTHS = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];

export function isPeriod(p: string | undefined | null): p is Period {
  return !!p && /^\d{4}(0[1-9]|1[0-2])$/.test(p);
}

export function periodFromDate(isoDate: string): Period {
  return isoDate.slice(0, 4) + isoDate.slice(5, 7);
}

export function currentPeriod(now = new Date()): Period {
  return `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export function periodLabel(p: Period): string {
  return `${MONTHS[Number(p.slice(4)) - 1]} ${p.slice(0, 4)}`;
}

export function periodYear(p: Period): number {
  return Number(p.slice(0, 4));
}

export function shiftPeriod(p: Period, months: number): Period {
  const d = new Date(Number(p.slice(0, 4)), Number(p.slice(4)) - 1 + months, 1);
  return currentPeriod(d);
}

export function periodRange(p: Period): { from: string; to: string } {
  const y = Number(p.slice(0, 4));
  const m = Number(p.slice(4));
  const last = new Date(y, m, 0).getDate();
  const mm = String(m).padStart(2, "0");
  return { from: `${y}-${mm}-01`, to: `${y}-${mm}-${String(last).padStart(2, "0")}` };
}
