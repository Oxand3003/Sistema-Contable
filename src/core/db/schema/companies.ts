import { integer, pgEnum, pgTable, primaryKey, text, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { createdAt, id } from "./_shared";
import { accounts, memberships } from "./identity";

/** RER = Régimen Especial, RMT = Régimen MYPE Tributario, RG = Régimen General (RF09). */
export const taxRegimeEnum = pgEnum("tax_regime", ["RER", "RMT", "RG"]);

/** Carteras para agrupar clientes de un estudio (RF28). */
export const portfolios = pgTable("portfolios", {
  id: id(),
  accountId: uuid("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  createdAt: createdAt(),
});

/** Empresa cliente (contribuyente) cuya contabilidad se lleva. */
export const companies = pgTable(
  "companies",
  {
    id: id(),
    accountId: uuid("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
    ruc: text("ruc").notNull(),
    businessName: text("business_name").notNull(),
    taxRegime: taxRegimeEnum("tax_regime").notNull(),
    portfolioId: uuid("portfolio_id").references(() => portfolios.id, { onDelete: "set null" }),
    /** Honorario mensual que el estudio cobra a este cliente, en céntimos (RF29). */
    monthlyFeeCents: integer("monthly_fee_cents").notNull().default(0),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("companies_account_ruc_uq").on(t.accountId, t.ruc)],
);

/** Qué empresas puede ver un asistente (RF26). */
export const companyAssignments = pgTable(
  "company_assignments",
  {
    membershipId: uuid("membership_id").notNull().references(() => memberships.id, { onDelete: "cascade" }),
    companyId: uuid("company_id").notNull().references(() => companies.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.membershipId, t.companyId] })],
);
