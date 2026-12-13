import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { and, eq, gt } from "drizzle-orm";
import { cache } from "react";
import { getDb } from "@/core/db/client";
import { accounts, memberships, sessions, subscriptions, users } from "@/core/db/schema";

export const SESSION_COOKIE = "cuadra_session";
const SESSION_DAYS = 30;

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function createSession(userId: string, accountId: string) {
  const db = await getDb();
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  await db.insert(sessions).values({ id: hashToken(token), userId, accountId, expiresAt });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    const db = await getDb();
    await db.delete(sessions).where(eq(sessions.id, hashToken(token)));
  }
  jar.delete(SESSION_COOKIE);
}

export type Role = "owner" | "accountant" | "assistant";

/** Contexto del inquilino: quién es, en qué cuenta está y con qué plan. Se pasa a todos los servicios. */
export interface TenantContext {
  userId: string;
  userName: string;
  email: string;
  accountId: string;
  accountName: string;
  membershipId: string;
  role: Role;
  planCode: string;
  subscriptionStatus: string;
  trialEndsAt: Date | null;
}

/** Lee la sesión una sola vez por request (React cache). */
export const getContext = cache(async (): Promise<TenantContext | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const db = await getDb();
  const [row] = await db
    .select({
      userId: users.id,
      userName: users.name,
      email: users.email,
      accountId: accounts.id,
      accountName: accounts.name,
      membershipId: memberships.id,
      role: memberships.role,
      planCode: subscriptions.planCode,
      subscriptionStatus: subscriptions.status,
      trialEndsAt: subscriptions.trialEndsAt,
    })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .innerJoin(accounts, eq(accounts.id, sessions.accountId))
    .innerJoin(memberships, and(eq(memberships.accountId, sessions.accountId), eq(memberships.userId, sessions.userId)))
    .innerJoin(subscriptions, eq(subscriptions.accountId, sessions.accountId))
    .where(and(eq(sessions.id, hashToken(token)), gt(sessions.expiresAt, new Date())))
    .limit(1);
  return row ?? null;
});
