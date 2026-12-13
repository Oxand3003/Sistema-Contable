import type { Cents } from "@/core/lib/money";
import { isDebitNature } from "./pcge";

export interface AccountMovement {
  code: string;
  name: string;
  debit: Cents;
  credit: Cents;
}

export interface TrialBalanceRow extends AccountMovement {
  debitBalance: Cents;
  creditBalance: Cents;
}

/** Balance de comprobación (sumas y saldos), RF08. */
export function trialBalance(movements: AccountMovement[]) {
  const rows: TrialBalanceRow[] = movements
    .filter((m) => m.debit !== 0 || m.credit !== 0)
    .sort((a, b) => a.code.localeCompare(b.code))
    .map((m) => {
      const diff = m.debit - m.credit;
      return { ...m, debitBalance: diff > 0 ? diff : 0, creditBalance: diff < 0 ? -diff : 0 };
    });
  const totals = rows.reduce(
    (t, r) => ({
      debit: t.debit + r.debit,
      credit: t.credit + r.credit,
      debitBalance: t.debitBalance + r.debitBalance,
      creditBalance: t.creditBalance + r.creditBalance,
    }),
    { debit: 0, credit: 0, debitBalance: 0, creditBalance: 0 },
  );
  return { rows, totals, balanced: totals.debit === totals.credit };
}

/** Saldo con el signo natural de la cuenta (positivo = saldo normal). */
export function naturalBalance(m: AccountMovement): Cents {
  return isDebitNature(m.code) ? m.debit - m.credit : m.credit - m.debit;
}

export interface StatementLine {
  key: string;
  label: string;
  amount: Cents;
  accounts?: { code: string; name: string; amount: Cents }[];
}

const byPrefix = (movements: AccountMovement[], prefixes: string[]) =>
  movements.filter((m) => prefixes.some((p) => m.code.startsWith(p)));

function group(key: string, label: string, movements: AccountMovement[], prefixes: string[]): StatementLine {
  const accs = byPrefix(movements, prefixes)
    .map((m) => ({ code: m.code, name: m.name, amount: naturalBalance(m) }))
    .filter((a) => a.amount !== 0);
  return { key, label, amount: accs.reduce((a, b) => a + b.amount, 0), accounts: accs };
}

/**
 * Estado de resultados por naturaleza (RF08). Usa solo cuentas de detalle
 * (los movimientos ya deben venir agregados por cuenta imputable).
 */
export function incomeStatement(movements: AccountMovement[]) {
  const sales = group("sales", "Ventas netas", movements, ["70"]);
  const cost = group("cost", "Costo de ventas y compras", movements, ["60", "61", "69"]);
  const grossProfit = sales.amount - cost.amount;
  const personnel = group("personnel", "Gastos de personal", movements, ["62"]);
  const services = group("services", "Servicios de terceros", movements, ["63"]);
  const taxes = group("taxes", "Tributos", movements, ["64"]);
  const other = group("other", "Otros gastos de gestión", movements, ["65", "66"]);
  const depreciation = group("depreciation", "Depreciación y provisiones", movements, ["68"]);
  const operatingExpenses = personnel.amount + services.amount + taxes.amount + other.amount + depreciation.amount;
  const operatingProfit = grossProfit - operatingExpenses;
  const otherIncome = group("otherIncome", "Otros ingresos", movements, ["71", "72", "73", "74", "75", "76", "77", "78"]);
  const financial = group("financial", "Gastos financieros", movements, ["67"]);
  const netProfit = operatingProfit + otherIncome.amount - financial.amount;
  return {
    sections: { sales, cost, personnel, services, taxes, other, depreciation, otherIncome, financial },
    grossProfit,
    operatingExpenses,
    operatingProfit,
    netProfit,
  };
}

/** Estado de situación financiera (RF08). Incluye el resultado del periodo en el patrimonio. */
export function balanceSheet(movements: AccountMovement[]) {
  const current = group("currentAssets", "Activo corriente", movements, ["10", "11", "12", "13", "14", "16", "17", "18", "19", "20", "21", "22", "23", "24", "25", "26", "27", "28", "29"]);
  const nonCurrent = group("nonCurrentAssets", "Activo no corriente", movements, ["3"]);
  const liabilities = group("liabilities", "Pasivo", movements, ["4"]);
  const equity = group("equity", "Patrimonio", movements, ["5"]);
  const result = incomeStatement(movements).netProfit;
  const totalAssets = current.amount + nonCurrent.amount;
  const totalEquity = equity.amount + result;
  return {
    current,
    nonCurrent,
    liabilities,
    equity,
    periodResult: result,
    totalAssets,
    totalLiabilities: liabilities.amount,
    totalEquity,
    balanced: totalAssets === liabilities.amount + totalEquity,
  };
}
