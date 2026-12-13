import { pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { createdAt, id } from "./_shared";

/**
 * Cuenta = suscriptor (tenant). Puede ser un estudio contable o una empresa
 * que lleva su propia contabilidad. Todo dato de negocio cuelga de una cuenta.
 */
export const accounts = pgTable("accounts", {
  id: id(),
  name: text("name").notNull(),
  createdAt: createdAt(),
});

export const users = pgTable(
  "users",
  {
    id: id(),
    email: text("email").notNull(),
    name: text("name").notNull(),
    passwordHash: text("password_hash").notNull(),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("users_email_uq").on(t.email)],
);

/** owner: dueño de la suscripción · accountant: contador · assistant: asistente con acceso limitado (RF26). */
export const roleEnum = pgEnum("member_role", ["owner", "accountant", "assistant"]);

export const memberships = pgTable(
  "memberships",
  {
    id: id(),
    accountId: uuid("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    role: roleEnum("role").notNull(),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("memberships_account_user_uq").on(t.accountId, t.userId)],
);

export const sessions = pgTable("sessions", {
  /** SHA-256 del token de la cookie; el token en claro nunca se guarda. */
  id: text("id").primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  accountId: uuid("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: createdAt(),
});
