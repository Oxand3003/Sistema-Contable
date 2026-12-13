import "server-only";
import { and, count, eq } from "drizzle-orm";
import { getDb } from "@/core/db/client";
import { accounts, companyAssignments, companies, memberships, subscriptions, users } from "@/core/db/schema";
import { hashPassword, verifyPassword } from "@/core/auth/password";
import type { Role, TenantContext } from "@/core/auth/session";
import { DomainError } from "@/core/lib/result";
import { assertRole } from "@/core/auth/guards";
import { TRIAL_DAYS, getPlan } from "@/modules/billing/plans";
import { canAddUser } from "@/modules/billing/limits";

export async function signUp(input: { accountName: string; name: string; email: string; password: string; planCode: string }) {
  getPlan(input.planCode);
  const db = await getDb();
  const email = input.email.toLowerCase().trim();
  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing) throw new DomainError("Ya existe una cuenta con ese correo.");
  const passwordHash = await hashPassword(input.password);
  return db.transaction(async (tx) => {
    const [account] = await tx.insert(accounts).values({ name: input.accountName.trim() }).returning();
    const [user] = await tx.insert(users).values({ email, name: input.name.trim(), passwordHash }).returning();
    await tx.insert(memberships).values({ accountId: account.id, userId: user.id, role: "owner" });
    await tx.insert(subscriptions).values({
      accountId: account.id,
      planCode: input.planCode,
      status: "trialing",
      trialEndsAt: new Date(Date.now() + TRIAL_DAYS * 86_400_000),
    });
    return { userId: user.id, accountId: account.id };
  });
}

export async function authenticate(email: string, password: string) {
  const db = await getDb();
  const [row] = await db
    .select({ id: users.id, passwordHash: users.passwordHash, accountId: memberships.accountId })
    .from(users)
    .innerJoin(memberships, eq(memberships.userId, users.id))
    .where(eq(users.email, email.toLowerCase().trim()))
    .orderBy(memberships.createdAt)
    .limit(1);
  // Comparar siempre, aunque no exista, para no filtrar qué correos están registrados por tiempo de respuesta.
  const ok = await verifyPassword(password, row?.passwordHash ?? "$2b$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinva");
  if (!row || !ok) throw new DomainError("Correo o contraseña incorrectos.");
  return { userId: row.id, accountId: row.accountId };
}

export async function listMembers(ctx: TenantContext) {
  const db = await getDb();
  const rows = await db
    .select({ membershipId: memberships.id, role: memberships.role, userId: users.id, name: users.name, email: users.email })
    .from(memberships)
    .innerJoin(users, eq(users.id, memberships.userId))
    .where(eq(memberships.accountId, ctx.accountId))
    .orderBy(memberships.createdAt);
  const assignments = await db
    .select({ membershipId: companyAssignments.membershipId, companyId: companyAssignments.companyId })
    .from(companyAssignments)
    .innerJoin(companies, eq(companies.id, companyAssignments.companyId))
    .where(eq(companies.accountId, ctx.accountId));
  return rows.map((r) => ({ ...r, companyIds: assignments.filter((a) => a.membershipId === r.membershipId).map((a) => a.companyId) }));
}

export async function countMembers(accountId: string) {
  const db = await getDb();
  const [r] = await db.select({ n: count() }).from(memberships).where(eq(memberships.accountId, accountId));
  return r.n;
}

/**
 * El dueño agrega a un miembro del equipo respetando el tope de usuarios del plan.
 * Fase 1: se crea con contraseña temporal. Fase 2: invitación por correo.
 */
export async function addMember(ctx: TenantContext, input: { name: string; email: string; password: string; role: Exclude<Role, "owner"> }) {
  assertRole(ctx, "owner");
  const check = canAddUser(ctx.planCode, await countMembers(ctx.accountId));
  if (!check.ok) throw new DomainError(check.reason);
  const db = await getDb();
  const email = input.email.toLowerCase().trim();
  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing) throw new DomainError("Ese correo ya está registrado.");
  const passwordHash = await hashPassword(input.password);
  await db.transaction(async (tx) => {
    const [user] = await tx.insert(users).values({ email, name: input.name.trim(), passwordHash }).returning();
    await tx.insert(memberships).values({ accountId: ctx.accountId, userId: user.id, role: input.role });
  });
}

/** Asigna empresas a un asistente (RF26). */
export async function setAssignments(ctx: TenantContext, membershipId: string, companyIds: string[]) {
  assertRole(ctx, "owner", "accountant");
  const db = await getDb();
  const [m] = await db.select().from(memberships).where(and(eq(memberships.id, membershipId), eq(memberships.accountId, ctx.accountId))).limit(1);
  if (!m) throw new DomainError("Miembro no encontrado.");
  const own = await db.select({ id: companies.id }).from(companies).where(eq(companies.accountId, ctx.accountId));
  const allowed = new Set(own.map((c) => c.id));
  const ids = companyIds.filter((id) => allowed.has(id));
  await db.transaction(async (tx) => {
    await tx.delete(companyAssignments).where(eq(companyAssignments.membershipId, membershipId));
    if (ids.length) await tx.insert(companyAssignments).values(ids.map((companyId) => ({ membershipId, companyId })));
  });
}
