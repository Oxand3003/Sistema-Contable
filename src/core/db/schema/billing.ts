import { pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { createdAt, id } from "./_shared";
import { accounts } from "./identity";

export const subscriptionStatusEnum = pgEnum("subscription_status", [
  "trialing",
  "active",
  "past_due",
  "canceled",
]);

/** Una suscripción por cuenta. El catálogo de planes vive en código (modules/billing/plans.ts). */
export const subscriptions = pgTable(
  "subscriptions",
  {
    id: id(),
    accountId: uuid("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
    planCode: text("plan_code").notNull(),
    status: subscriptionStatusEnum("status").notNull(),
    trialEndsAt: timestamp("trial_ends_at", { withTimezone: true }),
    currentPeriodEnd: timestamp("current_period_end", { withTimezone: true }),
    /** Pasarela de pago (manual, culqi, mercadopago…) y su referencia externa. */
    provider: text("provider").notNull().default("manual"),
    providerRef: text("provider_ref"),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("subscriptions_account_uq").on(t.accountId)],
);
