import { describe, expect, it } from "vitest";
import { toCents, centsToDecimal, formatMoney } from "@/core/lib/money";
import { validateEntry } from "./journal";
import { amountsFromBase, amountsFromTotal, buildDocumentLines } from "./documents";
import { DEFAULT_POSTING_RULES } from "./pcge";
import { balanceSheet, incomeStatement, trialBalance, type AccountMovement } from "./statements";

describe("money", () => {
  it("convierte y redondea half-up", () => {
    expect(toCents("10.005")).toBe(1001);
    expect(toCents("1,234.5")).toBe(123450);
    expect(toCents(-3.2)).toBe(-320);
    expect(centsToDecimal(-5)).toBe("-0.05");
    expect(formatMoney(123450)).toBe("S/ 1,234.50");
  });
});

describe("partida doble", () => {
  it("acepta un asiento cuadrado", () => {
    expect(validateEntry([
      { accountCode: "101", debit: 1000, credit: 0 },
      { accountCode: "501", debit: 0, credit: 1000 },
    ])).toEqual({ ok: true });
  });
  it("rechaza un asiento descuadrado o con línea en ambos lados", () => {
    const r = validateEntry([
      { accountCode: "101", debit: 1000, credit: 5 },
      { accountCode: "501", debit: 0, credit: 900 },
    ]);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.length).toBeGreaterThanOrEqual(2);
  });
});

describe("comprobantes", () => {
  it("calcula IGV 18%", () => {
    expect(amountsFromBase(10000)).toEqual({ taxableBase: 10000, igv: 1800, nonTaxed: 0, total: 11800 });
    expect(amountsFromTotal(11800)).toEqual({ taxableBase: 10000, igv: 1800, nonTaxed: 0, total: 11800 });
  });
  it("genera el asiento de venta y su nota de crédito invertida", () => {
    const a = amountsFromBase(10000);
    const sale = buildDocumentLines("sale", "01", a, DEFAULT_POSTING_RULES.sale);
    expect(sale).toEqual([
      { accountCode: "1212", debit: 11800, credit: 0 },
      { accountCode: "40111", debit: 0, credit: 1800 },
      { accountCode: "7011", debit: 0, credit: 10000, costCenterId: undefined },
    ]);
    const nc = buildDocumentLines("sale", "07", a, DEFAULT_POSTING_RULES.sale);
    expect(nc[0]).toMatchObject({ accountCode: "1212", debit: 0, credit: 11800 });
    expect(validateEntry(nc).ok).toBe(true);
  });
  it("genera el asiento de compra con cuenta elegida", () => {
    const lines = buildDocumentLines("purchase", "01", amountsFromBase(5000), DEFAULT_POSTING_RULES.purchase, { baseAccountCode: "6361" });
    expect(lines.map((l) => l.accountCode)).toEqual(["6361", "40111", "4212"]);
    expect(validateEntry(lines).ok).toBe(true);
  });
});

describe("estados financieros", () => {
  const mv: AccountMovement[] = [
    { code: "1041", name: "Banco", debit: 500000, credit: 0 },
    { code: "501", name: "Capital", debit: 0, credit: 300000 },
    { code: "1212", name: "Clientes", debit: 118000, credit: 0 },
    { code: "40111", name: "IGV", debit: 9000, credit: 18000 },
    { code: "7011", name: "Ventas", debit: 0, credit: 100000 },
    { code: "6361", name: "Luz", debit: 50000, credit: 0 },
    { code: "4212", name: "Proveedores", debit: 0, credit: 59000 },
    { code: "4511", name: "Préstamo", debit: 0, credit: 200000 },
  ];
  it("cuadra el balance de comprobación", () => {
    const tb = trialBalance(mv);
    expect(tb.balanced).toBe(true);
    expect(tb.totals.debitBalance).toBe(tb.totals.creditBalance);
  });
  it("calcula utilidad y cuadra la situación financiera", () => {
    expect(incomeStatement(mv).netProfit).toBe(50000);
    const bs = balanceSheet(mv);
    expect(bs.totalAssets).toBe(618000);
    expect(bs.balanced).toBe(true);
  });
});
