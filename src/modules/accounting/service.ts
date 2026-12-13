import "server-only";
import { and, asc, desc, eq, inArray, max, sql } from "drizzle-orm";
import { getDb } from "@/core/db/client";
import type { Executor } from "@/core/db/create";
import {
  costCenters,
  journalEntries,
  journalLines,
  ledgerAccounts,
  postingRules,
  taxDocuments,
} from "@/core/db/schema";
import type { TenantContext } from "@/core/auth/session";
import type { Company } from "@/core/tenancy/companies";
import { assertRole } from "@/core/auth/guards";
import { DomainError } from "@/core/lib/result";
import { centsToDecimal, toCents, type Cents } from "@/core/lib/money";
import { periodFromDate } from "@/core/lib/period";
import { validateEntry, type LineInput } from "./domain/journal";
import { amountsFromBase, buildDocumentLines, DOC_TYPES } from "./domain/documents";

type EntrySource = (typeof journalEntries.$inferInsert)["source"];

const canWrite = (ctx: TenantContext) => assertRole(ctx, "owner", "accountant", "assistant");

/** Registra un asiento validando partida doble y que las cuentas existan y sean imputables. */
async function postEntry(
  tx: Executor,
  ctx: TenantContext,
  company: Company,
  input: { date: string; description: string; source: EntrySource; lines: LineInput[] },
) {
  const check = validateEntry(input.lines);
  if (!check.ok) throw new DomainError(check.errors.join(" "));
  const codes = [...new Set(input.lines.map((l) => l.accountCode))];
  const accs = await tx
    .select({ id: ledgerAccounts.id, code: ledgerAccounts.code, postable: ledgerAccounts.postable })
    .from(ledgerAccounts)
    .where(and(eq(ledgerAccounts.companyId, company.id), inArray(ledgerAccounts.code, codes)));
  const byCode = new Map(accs.map((a) => [a.code, a]));
  for (const code of codes) {
    const a = byCode.get(code);
    if (!a) throw new DomainError(`La cuenta ${code} no existe en el plan contable de la empresa.`);
    if (!a.postable) throw new DomainError(`La cuenta ${code} es de agrupación y no recibe movimientos.`);
  }
  const period = periodFromDate(input.date);
  const [{ last }] = await tx
    .select({ last: max(journalEntries.number) })
    .from(journalEntries)
    .where(and(eq(journalEntries.companyId, company.id), eq(journalEntries.period, period)));
  const [entry] = await tx
    .insert(journalEntries)
    .values({
      accountId: ctx.accountId,
      companyId: company.id,
      number: (last ?? 0) + 1,
      date: input.date,
      period,
      description: input.description,
      source: input.source,
      createdBy: ctx.userId,
    })
    .returning();
  await tx.insert(journalLines).values(
    input.lines
      .filter((l) => l.debit || l.credit)
      .map((l) => ({
        entryId: entry.id,
        ledgerAccountId: byCode.get(l.accountCode)!.id,
        costCenterId: l.costCenterId || null,
        debit: centsToDecimal(l.debit),
        credit: centsToDecimal(l.credit),
        description: l.description || null,
      })),
  );
  return entry;
}

export async function createManualEntry(
  ctx: TenantContext,
  company: Company,
  input: { date: string; description: string; lines: LineInput[] },
) {
  canWrite(ctx);
  const db = await getDb();
  return db.transaction((tx) => postEntry(tx, ctx, company, { ...input, source: "manual" }));
}

export async function deleteEntry(ctx: TenantContext, company: Company, entryId: string) {
  assertRole(ctx, "owner", "accountant");
  const db = await getDb();
  await db.transaction(async (tx) => {
    await tx.delete(taxDocuments).where(and(eq(taxDocuments.companyId, company.id), eq(taxDocuments.journalEntryId, entryId)));
    await tx.delete(journalEntries).where(and(eq(journalEntries.id, entryId), eq(journalEntries.companyId, company.id)));
  });
}

export interface DocumentInput {
  kind: "sale" | "purchase";
  docType: string;
  series: string;
  number: string;
  issueDate: string;
  counterpartyDocType: string;
  counterpartyDoc: string;
  counterpartyName: string;
  currency: "PEN" | "USD";
  exchangeRate: number;
  /** Importes en la moneda del comprobante. */
  taxableBase: Cents;
  nonTaxed: Cents;
  ledgerAccountCode?: string;
  costCenterId?: string | null;
}

/** Registra un comprobante en el Registro de Ventas/Compras y genera su asiento automático (RF01). */
export async function registerDocument(ctx: TenantContext, company: Company, input: DocumentInput) {
  canWrite(ctx);
  if (!DOC_TYPES[input.docType]) throw new DomainError("Tipo de comprobante no soportado.");
  const fx = input.currency === "PEN" ? 1 : input.exchangeRate;
  if (!(fx > 0)) throw new DomainError("Indica el tipo de cambio.");
  const amounts = amountsFromBase(Math.round(input.taxableBase * fx), Math.round(input.nonTaxed * fx));
  const db = await getDb();
  return db.transaction(async (tx) => {
    const [rule] = await tx
      .select()
      .from(postingRules)
      .where(and(eq(postingRules.companyId, company.id), eq(postingRules.kind, input.kind)))
      .limit(1);
    if (!rule) throw new DomainError("La empresa no tiene reglas contables configuradas.");
    const baseAccount = input.ledgerAccountCode || rule.baseAccountCode;
    const lines = buildDocumentLines(input.kind, input.docType, amounts, rule, {
      baseAccountCode: baseAccount,
      costCenterId: input.costCenterId,
    });
    const label = `${DOC_TYPES[input.docType].name} ${input.series}-${input.number}`;
    const entry = await postEntry(tx, ctx, company, {
      date: input.issueDate,
      description: `${input.kind === "sale" ? "Venta" : "Compra"} · ${label} · ${input.counterpartyName}`,
      source: input.kind,
      lines,
    });
    try {
      const [doc] = await tx
        .insert(taxDocuments)
        .values({
          accountId: ctx.accountId,
          companyId: company.id,
          kind: input.kind,
          docType: input.docType,
          series: input.series.toUpperCase(),
          number: input.number,
          issueDate: input.issueDate,
          period: entry.period,
          counterpartyDocType: input.counterpartyDocType,
          counterpartyDoc: input.counterpartyDoc,
          counterpartyName: input.counterpartyName,
          currency: input.currency,
          exchangeRate: fx.toFixed(3),
          taxableBase: centsToDecimal(amounts.taxableBase),
          igv: centsToDecimal(amounts.igv),
          nonTaxed: centsToDecimal(amounts.nonTaxed),
          total: centsToDecimal(amounts.total),
          ledgerAccountCode: baseAccount,
          costCenterId: input.costCenterId || null,
          journalEntryId: entry.id,
        })
        .returning();
      return doc;
    } catch (e) {
      if (String((e as { cause?: unknown })?.cause ?? e).includes("tax_documents_uq") || String(e).includes("unique"))
        throw new DomainError("Ese comprobante ya está registrado.");
      throw e;
    }
  });
}

export async function deleteDocument(ctx: TenantContext, company: Company, documentId: string) {
  canWrite(ctx);
  const db = await getDb();
  await db.transaction(async (tx) => {
    const [doc] = await tx
      .select()
      .from(taxDocuments)
      .where(and(eq(taxDocuments.id, documentId), eq(taxDocuments.companyId, company.id)))
      .limit(1);
    if (!doc) return;
    await tx.delete(taxDocuments).where(eq(taxDocuments.id, doc.id));
    if (doc.journalEntryId) await tx.delete(journalEntries).where(eq(journalEntries.id, doc.journalEntryId));
  });
}

export async function listDocuments(company: Company, kind: "sale" | "purchase", period: string) {
  const db = await getDb();
  return db
    .select()
    .from(taxDocuments)
    .where(and(eq(taxDocuments.companyId, company.id), eq(taxDocuments.kind, kind), eq(taxDocuments.period, period)))
    .orderBy(asc(taxDocuments.issueDate), asc(taxDocuments.series), asc(taxDocuments.number));
}

/** Libro Diario del periodo: asientos con sus líneas (RF07). */
export async function listEntries(company: Company, period: string) {
  const db = await getDb();
  const entries = await db
    .select()
    .from(journalEntries)
    .where(and(eq(journalEntries.companyId, company.id), eq(journalEntries.period, period)))
    .orderBy(asc(journalEntries.date), asc(journalEntries.number));
  if (!entries.length) return [];
  const lines = await db
    .select({
      entryId: journalLines.entryId,
      code: ledgerAccounts.code,
      name: ledgerAccounts.name,
      debit: journalLines.debit,
      credit: journalLines.credit,
      description: journalLines.description,
      costCenter: costCenters.code,
    })
    .from(journalLines)
    .innerJoin(ledgerAccounts, eq(ledgerAccounts.id, journalLines.ledgerAccountId))
    .leftJoin(costCenters, eq(costCenters.id, journalLines.costCenterId))
    .where(inArray(journalLines.entryId, entries.map((e) => e.id)))
    .orderBy(asc(journalLines.id));
  return entries.map((e) => ({
    ...e,
    lines: lines
      .filter((l) => l.entryId === e.id)
      .map((l) => ({ ...l, debit: toCents(l.debit), credit: toCents(l.credit) }))
      .sort((a, b) => (b.debit > 0 ? 1 : 0) - (a.debit > 0 ? 1 : 0)),
  }));
}

/* ---------- Plan contable (RF06) ---------- */

export async function listLedgerAccounts(company: Company) {
  const db = await getDb();
  return db.select().from(ledgerAccounts).where(eq(ledgerAccounts.companyId, company.id)).orderBy(asc(ledgerAccounts.code));
}

export async function upsertLedgerAccount(ctx: TenantContext, company: Company, input: { code: string; name: string; postable: boolean }) {
  assertRole(ctx, "owner", "accountant");
  if (!/^\d{2,10}$/.test(input.code)) throw new DomainError("El código debe tener entre 2 y 10 dígitos.");
  const db = await getDb();
  await db
    .insert(ledgerAccounts)
    .values({ accountId: ctx.accountId, companyId: company.id, code: input.code, name: input.name.trim(), postable: input.postable })
    .onConflictDoUpdate({
      target: [ledgerAccounts.companyId, ledgerAccounts.code],
      set: { name: input.name.trim(), postable: input.postable },
    });
}

/* ---------- Reglas automáticas (RF01) y centros de costo (RF05) ---------- */

export async function getPostingRules(company: Company) {
  const db = await getDb();
  return db.select().from(postingRules).where(eq(postingRules.companyId, company.id));
}

export async function updatePostingRule(
  ctx: TenantContext,
  company: Company,
  kind: "sale" | "purchase",
  input: { baseAccountCode: string; igvAccountCode: string; counterpartAccountCode: string },
) {
  assertRole(ctx, "owner", "accountant");
  const db = await getDb();
  const codes = Object.values(input);
  const found = await db
    .select({ code: ledgerAccounts.code })
    .from(ledgerAccounts)
    .where(and(eq(ledgerAccounts.companyId, company.id), inArray(ledgerAccounts.code, codes), eq(ledgerAccounts.postable, true)));
  const missing = codes.filter((c) => !found.some((f) => f.code === c));
  if (missing.length) throw new DomainError(`Cuentas inexistentes o no imputables: ${missing.join(", ")}`);
  await db.update(postingRules).set(input).where(and(eq(postingRules.companyId, company.id), eq(postingRules.kind, kind)));
}

export async function listCostCenters(company: Company) {
  const db = await getDb();
  return db.select().from(costCenters).where(eq(costCenters.companyId, company.id)).orderBy(asc(costCenters.code));
}

export async function createCostCenter(ctx: TenantContext, company: Company, input: { code: string; name: string; kind: string }) {
  assertRole(ctx, "owner", "accountant");
  const db = await getDb();
  await db.insert(costCenters).values({ accountId: ctx.accountId, companyId: company.id, ...input });
}

export async function recentEntries(company: Company, limit = 6) {
  const db = await getDb();
  return db
    .select({
      id: journalEntries.id,
      date: journalEntries.date,
      number: journalEntries.number,
      period: journalEntries.period,
      description: journalEntries.description,
      source: journalEntries.source,
      createdAt: journalEntries.createdAt,
      total: sql<string>`coalesce(sum(${journalLines.debit}), 0)`,
    })
    .from(journalEntries)
    .leftJoin(journalLines, eq(journalLines.entryId, journalEntries.id))
    .where(eq(journalEntries.companyId, company.id))
    .groupBy(journalEntries.id)
    .orderBy(desc(journalEntries.date), desc(journalEntries.createdAt))
    .limit(limit);
}
