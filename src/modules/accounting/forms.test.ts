import { describe, expect, it } from "vitest";
import { documentSchema, entrySchema } from "./forms";

const receipt = {
  kind: "sale", docType: "01", series: "F001", number: "00000123", issueDate: "2026-12-13",
  counterpartyDocType: "6", counterpartyDoc: "20123456789", counterpartyName: "Muñoz & Hijos 2 S.A.C.",
  currency: "PEN", taxableBase: "150.25", nonTaxed: "", ledgerAccountCode: "7011",
};

describe("Registro de comprobantes", () => {
  it("acepta identificadores por tipo y conserva ceros iniciales", () => {
    expect(documentSchema.parse(receipt).number).toBe("00000123");
    for (const [counterpartyDocType, counterpartyDoc] of [["1", "01020304"], ["4", "CE1234"], ["7", "P4567"], ["0", undefined]]) {
      expect(documentSchema.safeParse({ ...receipt, kind: "purchase", counterpartyDocType, counterpartyDoc }).success).toBe(true);
    }
  });

  it("rechaza series, números, documentos y fechas con formato incorrecto", () => {
    for (const change of [
      { series: "F-01" }, { number: "F123" }, { number: "123456789" }, { counterpartyDoc: "123" },
      { counterpartyDoc: "20A23456789" }, { counterpartyDocType: "1" }, { issueDate: "2026-02-29" },
      { counterpartyName: "  " }, { ledgerAccountCode: "7011a" },
    ]) expect(documentSchema.safeParse({ ...receipt, ...change }).success).toBe(false);
  });

  it("admite tres decimales en el cambio y dos en los importes", () => {
    const usd = { ...receipt, currency: "USD", exchangeRate: "3.750" };
    expect(documentSchema.safeParse(usd).success).toBe(true);
    for (const change of [{ exchangeRate: "0" }, { exchangeRate: "3.7545" }, { exchangeRate: "1e3" }, { taxableBase: "1.234" }, { nonTaxed: "-1" }]) {
      expect(documentSchema.safeParse({ ...usd, ...change }).success).toBe(false);
    }
  });
});

describe("Validación de líneas del asiento", () => {
  const line = { accountCode: "101", debit: "12.50", credit: "", costCenterId: "" };
  const entry = {
    date: "2026-12-13", description: "Aporte N.º 3",
    lines: [line, { ...line, accountCode: "501", debit: "", credit: "12.50" }],
  };

  it("acepta líneas sin centro de costo y filas vacías adicionales", () => {
    const empty = { accountCode: "", debit: "", credit: "" };
    expect(entrySchema.safeParse({ ...entry, lines: [...entry.lines, empty] }).success).toBe(true);
  });

  it("rechaza cuentas incorrectas, importes negativos, letras y exceso de decimales", () => {
    for (const change of [{ accountCode: "" }, { accountCode: "10A" }, { debit: "-12" }, { debit: "12x" }, { credit: "1.234" }]) {
      expect(entrySchema.safeParse({ ...entry, lines: [{ ...line, ...change }, entry.lines[1]] }).success).toBe(false);
    }
  });
});
