/**
 * Datos de demostración: una cuenta de estudio contable con 3 empresas y 6 meses de movimientos.
 * Usuario: demo@cuadra.pe · Contraseña: demo12345
 * Seguro de ejecutar varias veces: si la cuenta demo existe, no hace nada.
 */
import "./env";
import { createDatabase } from "../src/core/db/create";
import * as s from "../src/core/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { DEFAULT_CHART, DEFAULT_POSTING_RULES } from "../src/modules/accounting/domain/pcge";
import { amountsFromBase, buildDocumentLines } from "../src/modules/accounting/domain/documents";
import type { LineInput } from "../src/modules/accounting/domain/journal";
import { centsToDecimal } from "../src/core/lib/money";
import { currentPeriod, shiftPeriod } from "../src/core/lib/period";

const EMAIL = "demo@cuadra.pe";

async function main() {
  const db = await createDatabase();
  const [exists] = await db.select().from(s.users).where(eq(s.users.email, EMAIL));
  if (exists) return console.log("✔ La cuenta demo ya existe (demo@cuadra.pe / demo12345)");

  const [account] = await db.insert(s.accounts).values({ name: "Estudio Contable Andino" }).returning();
  const [user] = await db.insert(s.users).values({ email: EMAIL, name: "Lucía Quispe", passwordHash: await bcrypt.hash("demo12345", 12) }).returning();
  await db.insert(s.memberships).values({ accountId: account.id, userId: user.id, role: "owner" });
  await db.insert(s.subscriptions).values({ accountId: account.id, planCode: "estudio", status: "trialing", trialEndsAt: new Date(Date.now() + 14 * 86_400_000) });
  const [lima, norte] = await db.insert(s.portfolios).values([{ accountId: account.id, name: "Lima Centro" }, { accountId: account.id, name: "Norte" }]).returning();

  const companies = await db.insert(s.companies).values([
    { accountId: account.id, ruc: "20601234560", businessName: "Comercial Los Andes S.A.C.", taxRegime: "RMT", portfolioId: lima.id, monthlyFeeCents: 45000 },
    { accountId: account.id, ruc: "20131312955", businessName: "Servicios Digitales Pacífico E.I.R.L.", taxRegime: "RG", portfolioId: lima.id, monthlyFeeCents: 80000 },
    { accountId: account.id, ruc: "10456789013", businessName: "Bodega Doña Rosa", taxRegime: "RER", portfolioId: norte.id, monthlyFeeCents: 15000 },
  ]).returning();

  for (const c of companies) {
    const accs = await db.insert(s.ledgerAccounts).values(DEFAULT_CHART.map(([code, name, postable]) => ({ accountId: account.id, companyId: c.id, code, name, postable }))).returning();
    const byCode = new Map(accs.map((a) => [a.code, a.id]));
    await db.insert(s.postingRules).values([
      { accountId: account.id, companyId: c.id, kind: "sale", ...DEFAULT_POSTING_RULES.sale },
      { accountId: account.id, companyId: c.id, kind: "purchase", ...DEFAULT_POSTING_RULES.purchase },
    ]);
    const counters = new Map<string, number>();
    const post = async (date: string, description: string, source: "manual" | "sale" | "purchase", lines: LineInput[]) => {
      const period = date.slice(0, 4) + date.slice(5, 7);
      const n = (counters.get(period) ?? 0) + 1;
      counters.set(period, n);
      const [e] = await db.insert(s.journalEntries).values({ accountId: account.id, companyId: c.id, number: n, date, period, description, source, createdBy: user.id }).returning();
      await db.insert(s.journalLines).values(lines.map((l) => ({ entryId: e.id, ledgerAccountId: byCode.get(l.accountCode)!, debit: centsToDecimal(l.debit), credit: centsToDecimal(l.credit) })));
      return e;
    };

    const scale = c.taxRegime === "RG" ? 3 : c.taxRegime === "RER" ? 0.4 : 1;
    const start = shiftPeriod(currentPeriod(), -5);
    const firstDate = `${start.slice(0, 4)}-${start.slice(4)}-01`;
    await post(firstDate, "Aporte de capital", "manual", [
      { accountCode: "1041", debit: Math.round(5_000_000 * scale), credit: 0 },
      { accountCode: "501", debit: 0, credit: Math.round(5_000_000 * scale) },
    ]);

    let seq = 100;
    for (let m = 0; m < 6; m++) {
      const period = shiftPeriod(start, m);
      const ymd = (d: number) => `${period.slice(0, 4)}-${period.slice(4)}-${String(d).padStart(2, "0")}`;
      const docs: { kind: "sale" | "purchase"; day: number; base: number; name: string; doc: string; account?: string }[] = [
        { kind: "sale", day: 5, base: (1_200_000 + m * 150_000) * scale, name: "Distribuidora San Martín S.A.", doc: "20100070970" },
        { kind: "sale", day: 14, base: (800_000 + m * 90_000) * scale, name: "Inversiones Miraflores S.A.C.", doc: "20512345678" },
        { kind: "sale", day: 22, base: (450_000 + (m % 3) * 60_000) * scale, name: "Corporación Lima Norte S.A.", doc: "20498765432" },
        { kind: "purchase", day: 3, base: (900_000 + m * 70_000) * scale, name: "Mayorista del Sur S.A.", doc: "20345678901", account: "6011" },
        { kind: "purchase", day: 10, base: 250_000 * scale, name: "Inmobiliaria Centro S.A.", doc: "20456789012", account: "6351" },
        { kind: "purchase", day: 18, base: 38_000 * scale, name: "Luz del Sur S.A.A.", doc: "20331898008", account: "6361" },
        { kind: "purchase", day: 20, base: 25_000 * scale, name: "Telefónica del Perú S.A.A.", doc: "20100017491", account: "6364" },
      ];
      for (const d of docs) {
        const amounts = amountsFromBase(Math.round(d.base));
        const kind = d.kind;
        const rule = DEFAULT_POSTING_RULES[kind];
        const lines = buildDocumentLines(kind, "01", amounts, rule, { baseAccountCode: d.account });
        const series = kind === "sale" ? "F001" : "E001";
        const number = String(++seq);
        const e = await post(ymd(d.day), `${kind === "sale" ? "Venta" : "Compra"} · Factura ${series}-${number} · ${d.name}`, kind, lines);
        await db.insert(s.taxDocuments).values({
          accountId: account.id, companyId: c.id, kind, docType: "01", series, number, issueDate: ymd(d.day), period,
          counterpartyDoc: d.doc, counterpartyName: d.name,
          taxableBase: centsToDecimal(amounts.taxableBase), igv: centsToDecimal(amounts.igv), nonTaxed: "0", total: centsToDecimal(amounts.total),
          ledgerAccountCode: d.account ?? rule.baseAccountCode, journalEntryId: e.id,
        });
      }
      const salary = Math.round(350_000 * scale);
      await post(ymd(28), "Planilla de remuneraciones del mes", "manual", [
        { accountCode: "6211", debit: salary, credit: 0 },
        { accountCode: "6271", debit: Math.round(salary * 0.09), credit: 0 },
        { accountCode: "4111", debit: 0, credit: salary },
        { accountCode: "4031", debit: 0, credit: Math.round(salary * 0.09) },
      ]);
    }
  }
  console.log("✔ Datos demo creados. Ingresa con demo@cuadra.pe / demo12345");
  process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });
