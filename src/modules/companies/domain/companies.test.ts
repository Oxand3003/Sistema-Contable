import { describe, expect, it } from "vitest";
import { isValidRuc, sortByRucDigit } from "./ruc";
import { booksForRegime } from "./regimes";
import { canAddCompany, canAddUser, canSwitchPlan } from "@/modules/billing/limits";

describe("RUC", () => {
  it("valida el dígito verificador", () => {
    expect(isValidRuc("20100070970")).toBe(true);
    expect(isValidRuc("20100070971")).toBe(false);
    expect(isValidRuc("123")).toBe(false);
  });
  it("ordena por último dígito", () => {
    expect(sortByRucDigit([{ ruc: "20100070970" }, { ruc: "20131312955" }]).map((c) => c.ruc.at(-1))).toEqual(["0", "5"]);
  });
});

describe("libros por régimen", () => {
  it("RER solo lleva compras y ventas", () => expect(booksForRegime("RER")).toEqual(["ventas", "compras"]));
  it("RG grande lleva contabilidad completa", () => expect(booksForRegime("RG", 500)).toContain("mayor"));
});

describe("topes por plan", () => {
  it("Esencial: 1 empresa y 1 usuario", () => {
    expect(canAddCompany("esencial", 0).ok).toBe(true);
    expect(canAddCompany("esencial", 1).ok).toBe(false);
    expect(canAddUser("esencial", 1).ok).toBe(false);
  });
  it("Estudio: 50 empresas y 2 usuarios", () => {
    expect(canAddCompany("estudio", 49).ok).toBe(true);
    expect(canAddCompany("estudio", 50).ok).toBe(false);
    expect(canAddUser("estudio", 1).ok).toBe(true);
  });
  it("VIP: empresas ilimitadas, 4 usuarios", () => {
    expect(canAddCompany("vip", 10_000).ok).toBe(true);
    expect(canAddUser("vip", 4).ok).toBe(false);
  });
  it("no deja bajar de plan si el uso excede", () => {
    expect(canSwitchPlan("esencial", { companies: 3, users: 1 }).ok).toBe(false);
  });
});
