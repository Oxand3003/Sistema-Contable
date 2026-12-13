import "server-only";
import { and, count, eq } from "drizzle-orm";
import { getDb } from "@/core/db/client";
import { companies, ledgerAccounts, portfolios, postingRules } from "@/core/db/schema";
import type { TenantContext } from "@/core/auth/session";
import { assertRole } from "@/core/auth/guards";
import { DomainError } from "@/core/lib/result";
import { canAddCompany } from "@/modules/billing/limits";
import { DEFAULT_CHART, DEFAULT_POSTING_RULES } from "@/modules/accounting/domain/pcge";
import { isValidRuc } from "./domain/ruc";
import type { TaxRegime } from "./domain/regimes";

export interface CompanyInput {
  ruc: string;
  businessName: string;
  taxRegime: TaxRegime;
  portfolioId?: string | null;
  monthlyFeeCents?: number;
}

export async function createCompany(ctx: TenantContext, input: CompanyInput) {
  assertRole(ctx, "owner", "accountant");
  if (!isValidRuc(input.ruc)) throw new DomainError("El RUC no es válido.");
  const db = await getDb();
  return db.transaction(async (tx) => {
    const [{ n }] = await tx.select({ n: count() }).from(companies).where(eq(companies.accountId, ctx.accountId));
    const check = canAddCompany(ctx.planCode, n);
    if (!check.ok) throw new DomainError(check.reason);
    const [dup] = await tx.select({ id: companies.id }).from(companies).where(and(eq(companies.accountId, ctx.accountId), eq(companies.ruc, input.ruc))).limit(1);
    if (dup) throw new DomainError("Ya registraste una empresa con ese RUC.");
    const [company] = await tx
      .insert(companies)
      .values({
        accountId: ctx.accountId,
        ruc: input.ruc,
        businessName: input.businessName.trim(),
        taxRegime: input.taxRegime,
        portfolioId: input.portfolioId || null,
        monthlyFeeCents: input.monthlyFeeCents ?? 0,
      })
      .returning();
    // Cada empresa recibe su propia copia del plan contable y de las reglas automáticas.
    await tx.insert(ledgerAccounts).values(
      DEFAULT_CHART.map(([code, name, postable]) => ({ accountId: ctx.accountId, companyId: company.id, code, name, postable })),
    );
    await tx.insert(postingRules).values([
      { accountId: ctx.accountId, companyId: company.id, kind: "sale" as const, ...DEFAULT_POSTING_RULES.sale },
      { accountId: ctx.accountId, companyId: company.id, kind: "purchase" as const, ...DEFAULT_POSTING_RULES.purchase },
    ]);
    return company;
  });
}

export async function updateCompany(ctx: TenantContext, companyId: string, input: Omit<CompanyInput, "ruc">) {
  assertRole(ctx, "owner", "accountant");
  const db = await getDb();
  await db
    .update(companies)
    .set({ businessName: input.businessName.trim(), taxRegime: input.taxRegime, portfolioId: input.portfolioId || null, monthlyFeeCents: input.monthlyFeeCents ?? 0 })
    .where(and(eq(companies.id, companyId), eq(companies.accountId, ctx.accountId)));
}

export async function listPortfolios(ctx: TenantContext) {
  const db = await getDb();
  return db.select().from(portfolios).where(eq(portfolios.accountId, ctx.accountId)).orderBy(portfolios.name);
}

export async function createPortfolio(ctx: TenantContext, name: string) {
  assertRole(ctx, "owner", "accountant");
  const db = await getDb();
  await db.insert(portfolios).values({ accountId: ctx.accountId, name: name.trim() });
}
