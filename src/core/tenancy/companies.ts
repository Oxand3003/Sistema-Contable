import "server-only";
import { and, eq, inArray } from "drizzle-orm";
import { notFound } from "next/navigation";
import { cache } from "react";
import { getDb } from "@/core/db/client";
import { companies, companyAssignments } from "@/core/db/schema";
import type { TenantContext } from "@/core/auth/session";

export type Company = typeof companies.$inferSelect;

/** IDs de empresas visibles para el usuario. null = todas las de la cuenta (owner / contador). */
export async function visibleCompanyIds(ctx: TenantContext): Promise<string[] | null> {
  if (ctx.role !== "assistant") return null;
  const db = await getDb();
  const rows = await db
    .select({ id: companyAssignments.companyId })
    .from(companyAssignments)
    .where(eq(companyAssignments.membershipId, ctx.membershipId));
  return rows.map((r) => r.id);
}

/**
 * Punto único de aislamiento entre inquilinos: toda pantalla de empresa pasa por aquí.
 * Verifica que la empresa sea de la cuenta y, si es asistente, que la tenga asignada (RF26).
 */
export const requireCompany = cache(async (ctx: TenantContext, companyId: string): Promise<Company> => {
  if (!/^[0-9a-f-]{36}$/i.test(companyId)) notFound();
  const db = await getDb();
  const [company] = await db
    .select()
    .from(companies)
    .where(and(eq(companies.id, companyId), eq(companies.accountId, ctx.accountId)))
    .limit(1);
  if (!company) notFound();
  const visible = await visibleCompanyIds(ctx);
  if (visible && !visible.includes(company.id)) notFound();
  return company;
});

export async function listCompanies(ctx: TenantContext): Promise<Company[]> {
  const db = await getDb();
  const visible = await visibleCompanyIds(ctx);
  if (visible && visible.length === 0) return [];
  return db
    .select()
    .from(companies)
    .where(and(eq(companies.accountId, ctx.accountId), visible ? inArray(companies.id, visible) : undefined))
    .orderBy(companies.businessName);
}
