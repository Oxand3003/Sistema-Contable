import "server-only";
import { count, eq } from "drizzle-orm";
import { getDb } from "@/core/db/client";
import { companies, subscriptions } from "@/core/db/schema";
import type { TenantContext } from "@/core/auth/session";
import { assertRole } from "@/core/auth/guards";
import { DomainError } from "@/core/lib/result";
import { countMembers } from "@/modules/identity/service";
import { canSwitchPlan } from "./limits";
import { getGateway } from "./gateway";
import { getPlan } from "./plans";

export async function getUsage(accountId: string) {
  const db = await getDb();
  const [c] = await db.select({ n: count() }).from(companies).where(eq(companies.accountId, accountId));
  return { companies: c.n, users: await countMembers(accountId) };
}

export async function changePlan(ctx: TenantContext, planCode: string) {
  assertRole(ctx, "owner");
  const plan = getPlan(planCode);
  const check = canSwitchPlan(plan.code, await getUsage(ctx.accountId));
  if (!check.ok) throw new DomainError(check.reason);
  const { checkoutUrl } = await getGateway().startCheckout({ accountId: ctx.accountId, planCode, email: ctx.email });
  if (checkoutUrl) return { checkoutUrl };
  const db = await getDb();
  await db.update(subscriptions).set({ planCode: plan.code }).where(eq(subscriptions.accountId, ctx.accountId));
  return { checkoutUrl: null };
}
