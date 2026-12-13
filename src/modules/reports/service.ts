import "server-only";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import { and, asc, eq, gte, lt, lte, sql } from "drizzle-orm";
import { getDb } from "@/core/db/client";
import { journalEntries, journalLines, ledgerAccounts, taxDocuments } from "@/core/db/schema";
import type { Company } from "@/core/tenancy/companies";
import { toCents } from "@/core/lib/money";
import { periodRange, shiftPeriod } from "@/core/lib/period";
import type { AccountMovement } from "@/modules/accounting/domain/statements";

/** Sumas de Debe y Haber por cuenta entre dos fechas (incluidas). */
export async function movements(company: Company, from: string | null, to: string): Promise<AccountMovement[]> {
  const db = await getDb();
  const rows = await db
    .select({
      code: ledgerAccounts.code,
      name: ledgerAccounts.name,
      debit: sql<string>`coalesce(sum(${journalLines.debit}), 0)`,
      credit: sql<string>`coalesce(sum(${journalLines.credit}), 0)`,
    })
    .from(journalLines)
    .innerJoin(journalEntries, eq(journalEntries.id, journalLines.entryId))
    .innerJoin(ledgerAccounts, eq(ledgerAccounts.id, journalLines.ledgerAccountId))
    .where(and(eq(journalEntries.companyId, company.id), from ? gte(journalEntries.date, from) : undefined, lte(journalEntries.date, to)))
    .groupBy(ledgerAccounts.code, ledgerAccounts.name)
    .orderBy(asc(ledgerAccounts.code));
  return rows.map((r) => ({ code: r.code, name: r.name, debit: toCents(r.debit), credit: toCents(r.credit) }));
}

export type Scope = "month" | "year";

export const scopeOf = (search: Record<string, string | string[] | undefined>): Scope => (search.alcance === "anio" ? "year" : "month");

/** Rango para reportes: el mes, o el acumulado del año hasta ese mes (RF08). */
export function scopeRange(period: string, scope: Scope) {
  const { from, to } = periodRange(period);
  return { from: scope === "year" ? `${period.slice(0, 4)}-01-01` : from, to };
}

/** Libro Mayor de una cuenta, con saldo inicial y saldo acumulado línea a línea (RF07). */
export async function ledgerFor(company: Company, accountCode: string, from: string, to: string) {
  const db = await getDb();
  const base = and(eq(journalEntries.companyId, company.id), sql`${ledgerAccounts.code} like ${accountCode + "%"}`);
  const [opening] = await db
    .select({ d: sql<string>`coalesce(sum(${journalLines.debit}),0)`, c: sql<string>`coalesce(sum(${journalLines.credit}),0)` })
    .from(journalLines)
    .innerJoin(journalEntries, eq(journalEntries.id, journalLines.entryId))
    .innerJoin(ledgerAccounts, eq(ledgerAccounts.id, journalLines.ledgerAccountId))
    .where(and(base, lt(journalEntries.date, from)));
  const rows = await db
    .select({
      date: journalEntries.date,
      number: journalEntries.number,
      period: journalEntries.period,
      description: journalEntries.description,
      code: ledgerAccounts.code,
      debit: journalLines.debit,
      credit: journalLines.credit,
    })
    .from(journalLines)
    .innerJoin(journalEntries, eq(journalEntries.id, journalLines.entryId))
    .innerJoin(ledgerAccounts, eq(ledgerAccounts.id, journalLines.ledgerAccountId))
    .where(and(base, gte(journalEntries.date, from), lte(journalEntries.date, to)))
    .orderBy(asc(journalEntries.date), asc(journalEntries.number));
  const openingBalance = toCents(opening.d) - toCents(opening.c);
  let running = openingBalance;
  const lines = rows.map((r) => {
    const debit = toCents(r.debit);
    const credit = toCents(r.credit);
    running += debit - credit;
    return { ...r, debit, credit, balance: running };
  });
  return { openingBalance, lines, closingBalance: running };
}

/** Totales de ventas y compras de los últimos N meses para el tablero. */
export async function monthlyTotals(company: Company, endPeriod: string, months = 6) {
  const db = await getDb();
  const start = shiftPeriod(endPeriod, -(months - 1));
  const signed = (col: AnyPgColumn) =>
    sql<string>`coalesce(sum(case when ${taxDocuments.docType} = '07' then -${col} else ${col} end), 0)`;
  const rows = await db
    .select({ period: taxDocuments.period, kind: taxDocuments.kind, base: signed(taxDocuments.taxableBase), nonTaxed: signed(taxDocuments.nonTaxed), igv: signed(taxDocuments.igv) })
    .from(taxDocuments)
    .where(and(eq(taxDocuments.companyId, company.id), gte(taxDocuments.period, start), lte(taxDocuments.period, endPeriod)))
    .groupBy(taxDocuments.period, taxDocuments.kind);
  const out: { period: string; sales: number; purchases: number; salesIgv: number; purchasesIgv: number }[] = [];
  for (let i = 0; i < months; i++) {
    const p = shiftPeriod(start, i);
    const s = rows.find((r) => r.period === p && r.kind === "sale");
    const c = rows.find((r) => r.period === p && r.kind === "purchase");
    out.push({
      period: p,
      sales: s ? toCents(s.base) + toCents(s.nonTaxed) : 0,
      purchases: c ? toCents(c.base) + toCents(c.nonTaxed) : 0,
      salesIgv: s ? toCents(s.igv) : 0,
      purchasesIgv: c ? toCents(c.igv) : 0,
    });
  }
  return out;
}
