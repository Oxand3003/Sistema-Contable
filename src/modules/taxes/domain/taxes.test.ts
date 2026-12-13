import { describe, expect, it } from "vitest";
import { monthlyLiquidation, itan } from "./liquidation";

const base = {
  year: 2026, salesBase: 1_000_000, salesIgv: 180_000, salesNonTaxed: 0,
  purchasesBase: 500_000, purchasesIgv: 90_000, ytdIncomeBefore: 0,
  perceptions: 0, retentions: 0, priorIgvCredit: 0, priorIrCredit: 0,
};

describe("liquidación mensual", () => {
  it("RMT hasta 300 UIT paga 1% de renta", () => {
    const r = monthlyLiquidation({ ...base, regime: "RMT" });
    expect(r.igv.payable).toBe(90_000);
    expect(r.ir.computed).toBe(10_000);
    expect(r.totalPayable).toBe(100_000);
  });
  it("RMT sobre 300 UIT pasa a 1.5%", () => {
    const r = monthlyLiquidation({ ...base, regime: "RMT", ytdIncomeBefore: 300 * 5500 * 100 });
    expect(r.ir.rate).toBe(0.015);
  });
  it("RG usa el coeficiente si es mayor", () => {
    expect(monthlyLiquidation({ ...base, regime: "RG", coefficient: 0.02 }).ir.computed).toBe(20_000);
  });
  it("aplica saldo a favor, percepciones y retenciones", () => {
    const r = monthlyLiquidation({ ...base, regime: "RER", priorIgvCredit: 50_000, perceptions: 30_000, retentions: 20_000 });
    expect(r.igv.payable).toBe(0);
    expect(r.igv.unusedRetentions).toBe(10_000);
  });
  it("arrastra saldo a favor cuando el crédito supera al débito", () => {
    const r = monthlyLiquidation({ ...base, regime: "RG", purchasesIgv: 200_000 });
    expect(r.igv.carryForward).toBe(20_000);
  });
  it("ITAN sobre el exceso de S/ 1 millón", () => {
    expect(itan(150_000_000).annual).toBe(200_000);
  });
});
