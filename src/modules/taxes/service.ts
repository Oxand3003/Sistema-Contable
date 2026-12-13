import "server-only";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import { and, eq, gte, lt, sql } from "drizzle-orm";
import { getDb } from "@/core/db/client";
import { taxAdjustments, taxDocuments } from "@/core/db/schema";
import type { TenantContext } from "@/core/auth/session";
import type { Company } from "@/core/tenancy/companies";
import { assertRole } from "@/core/auth/guards";
import { centsToDecimal, toCents, type Cents } from "@/core/lib/money";
import { periodYear } from "@/core/lib/period";
import { monthlyLiquidation } from "./domain/liquidation";

async function sums(company: Company, where: ReturnType<typeof and>) {
  const db = await getDb();
  const s = (col: AnyPgColumn) => sql<string>`coalesce(sum(case when ${taxDocuments.docType} = '07' then -${col} else ${col} end),0)`;
  const rows = await db
    .select({ kind: taxDocuments.kind, base: s(taxDocuments.taxableBase), igv: s(taxDocuments.igv), nonTaxed: s(taxDocuments.nonTaxed) })
    .from(taxDocuments)
    .where(and(eq(taxDocuments.companyId, company.id), where))
    .groupBy(taxDocuments.kind);
  const get = (k: "sale" | "purchase") => {
    const r = rows.find((x) => x.kind === k);
    return { base: toCents(r?.base), igv: toCents(r?.igv), nonTaxed: toCents(r?.nonTaxed) };
  };
  return { sale: get("sale"), purchase: get("purchase") };
}

export async function getAdjustments(company: Company, period: string) {
  const db = await getDb();
  const [a] = await db.select().from(taxAdjustments).where(and(eq(taxAdjustments.companyId, company.id), eq(taxAdjustments.period, period))).limit(1);
  return {
    perceptions: toCents(a?.perceptions),
    retentions: toCents(a?.retentions),
    priorIgvCredit: toCents(a?.priorIgvCredit),
    priorIrCredit: toCents(a?.priorIrCredit),
  };
}

export async function saveAdjustments(
  ctx: TenantContext,
  company: Company,
  period: string,
  v: { perceptions: Cents; retentions: Cents; priorIgvCredit: Cents; priorIrCredit: Cents },
) {
  assertRole(ctx, "owner", "accountant", "assistant");
  const db = await getDb();
  const values = {
    perceptions: centsToDecimal(v.perceptions),
    retentions: centsToDecimal(v.retentions),
    priorIgvCredit: centsToDecimal(v.priorIgvCredit),
    priorIrCredit: centsToDecimal(v.priorIrCredit),
  };
  await db
    .insert(taxAdjustments)
    .values({ accountId: ctx.accountId, companyId: company.id, period, ...values })
    .onConflictDoUpdate({ target: [taxAdjustments.companyId, taxAdjustments.period], set: values });
}

/** Liquidación mensual de IGV y pago a cuenta de renta (RF04). */
export async function liquidation(company: Company, period: string, coefficient?: number) {
  const month = await sums(company, eq(taxDocuments.period, period));
  const ytd = await sums(company, and(gte(taxDocuments.period, `${period.slice(0, 4)}01`), lt(taxDocuments.period, period)));
  const adj = await getAdjustments(company, period);
  return {
    month,
    adjustments: adj,
    result: monthlyLiquidation({
      regime: company.taxRegime,
      year: periodYear(period),
      salesBase: month.sale.base,
      salesIgv: month.sale.igv,
      salesNonTaxed: month.sale.nonTaxed,
      purchasesBase: month.purchase.base,
      purchasesIgv: month.purchase.igv,
      ytdIncomeBefore: ytd.sale.base + ytd.sale.nonTaxed,
      coefficient,
      ...adj,
    }),
  };
}
