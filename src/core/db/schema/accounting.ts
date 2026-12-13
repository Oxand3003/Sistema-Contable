import {
  boolean,
  date,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  text,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { createdAt, id } from "./_shared";
import { companies } from "./companies";
import { accounts, users } from "./identity";

/** Plan contable de cada empresa, editable (RF06). La naturaleza se deriva del código PCGE. */
export const ledgerAccounts = pgTable(
  "ledger_accounts",
  {
    id: id(),
    accountId: uuid("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
    companyId: uuid("company_id").notNull().references(() => companies.id, { onDelete: "cascade" }),
    code: text("code").notNull(),
    name: text("name").notNull(),
    /** Solo las cuentas de detalle reciben movimientos. */
    postable: boolean("postable").notNull().default(true),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("ledger_accounts_company_code_uq").on(t.companyId, t.code)],
);

/** Centros de costo / proyectos / unidades de negocio (RF05). */
export const costCenters = pgTable(
  "cost_centers",
  {
    id: id(),
    accountId: uuid("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
    companyId: uuid("company_id").notNull().references(() => companies.id, { onDelete: "cascade" }),
    code: text("code").notNull(),
    name: text("name").notNull(),
    kind: text("kind").notNull().default("cost_center"), // cost_center | project | business_unit
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("cost_centers_company_code_uq").on(t.companyId, t.code)],
);

export const entrySourceEnum = pgEnum("entry_source", ["manual", "sale", "purchase", "opening", "closing", "import"]);

export const journalEntries = pgTable(
  "journal_entries",
  {
    id: id(),
    accountId: uuid("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
    companyId: uuid("company_id").notNull().references(() => companies.id, { onDelete: "cascade" }),
    /** Correlativo por empresa y periodo. */
    number: integer("number").notNull(),
    date: date("date").notNull(),
    /** Periodo contable AAAAMM, p. ej. 202612. */
    period: text("period").notNull(),
    description: text("description").notNull(),
    source: entrySourceEnum("source").notNull().default("manual"),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex("journal_entries_company_period_number_uq").on(t.companyId, t.period, t.number),
    index("journal_entries_company_date_idx").on(t.companyId, t.date),
  ],
);

export const journalLines = pgTable(
  "journal_lines",
  {
    id: id(),
    entryId: uuid("entry_id").notNull().references(() => journalEntries.id, { onDelete: "cascade" }),
    ledgerAccountId: uuid("ledger_account_id").notNull().references(() => ledgerAccounts.id),
    costCenterId: uuid("cost_center_id").references(() => costCenters.id, { onDelete: "set null" }),
    debit: numeric("debit", { precision: 16, scale: 2 }).notNull().default("0"),
    credit: numeric("credit", { precision: 16, scale: 2 }).notNull().default("0"),
    description: text("description"),
  },
  (t) => [index("journal_lines_entry_idx").on(t.entryId), index("journal_lines_account_idx").on(t.ledgerAccountId)],
);

export const documentKindEnum = pgEnum("document_kind", ["sale", "purchase"]);

/** Comprobantes del Registro de Ventas y del Registro de Compras. */
export const taxDocuments = pgTable(
  "tax_documents",
  {
    id: id(),
    accountId: uuid("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
    companyId: uuid("company_id").notNull().references(() => companies.id, { onDelete: "cascade" }),
    kind: documentKindEnum("kind").notNull(),
    /** Tipo de comprobante según tabla 10 SUNAT: 01 factura, 03 boleta, 07 nota de crédito, 08 nota de débito. */
    docType: text("doc_type").notNull(),
    series: text("series").notNull(),
    number: text("number").notNull(),
    issueDate: date("issue_date").notNull(),
    period: text("period").notNull(),
    counterpartyDocType: text("counterparty_doc_type").notNull().default("6"), // 6 RUC, 1 DNI
    counterpartyDoc: text("counterparty_doc").notNull(),
    counterpartyName: text("counterparty_name").notNull(),
    currency: text("currency").notNull().default("PEN"),
    exchangeRate: numeric("exchange_rate", { precision: 10, scale: 3 }).notNull().default("1"),
    /** Importes en soles. */
    taxableBase: numeric("taxable_base", { precision: 16, scale: 2 }).notNull(),
    igv: numeric("igv", { precision: 16, scale: 2 }).notNull(),
    nonTaxed: numeric("non_taxed", { precision: 16, scale: 2 }).notNull().default("0"),
    total: numeric("total", { precision: 16, scale: 2 }).notNull(),
    /** Cuenta de gasto/costo (compras) o de ingreso (ventas) usada en el asiento. */
    ledgerAccountCode: text("ledger_account_code").notNull(),
    costCenterId: uuid("cost_center_id").references(() => costCenters.id, { onDelete: "set null" }),
    journalEntryId: uuid("journal_entry_id").references(() => journalEntries.id, { onDelete: "set null" }),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex("tax_documents_uq").on(t.companyId, t.kind, t.docType, t.series, t.number, t.counterpartyDoc),
    index("tax_documents_company_period_idx").on(t.companyId, t.period, t.kind),
  ],
);

/** Reglas de contabilización automática por empresa (RF01). */
export const postingRules = pgTable(
  "posting_rules",
  {
    id: id(),
    accountId: uuid("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
    companyId: uuid("company_id").notNull().references(() => companies.id, { onDelete: "cascade" }),
    kind: documentKindEnum("kind").notNull(),
    /** Cuenta por defecto para la base imponible (70xx en ventas, 60xx/63xx en compras). */
    baseAccountCode: text("base_account_code").notNull(),
    igvAccountCode: text("igv_account_code").notNull(),
    /** Cuenta por cobrar (12xx) o por pagar (42xx). */
    counterpartAccountCode: text("counterpart_account_code").notNull(),
  },
  (t) => [uniqueIndex("posting_rules_company_kind_uq").on(t.companyId, t.kind)],
);

/** Ajustes manuales de la liquidación mensual (percepciones, retenciones, saldo a favor). RF04 */
export const taxAdjustments = pgTable(
  "tax_adjustments",
  {
    id: id(),
    accountId: uuid("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
    companyId: uuid("company_id").notNull().references(() => companies.id, { onDelete: "cascade" }),
    period: text("period").notNull(),
    perceptions: numeric("perceptions", { precision: 16, scale: 2 }).notNull().default("0"),
    retentions: numeric("retentions", { precision: 16, scale: 2 }).notNull().default("0"),
    priorIgvCredit: numeric("prior_igv_credit", { precision: 16, scale: 2 }).notNull().default("0"),
    priorIrCredit: numeric("prior_ir_credit", { precision: 16, scale: 2 }).notNull().default("0"),
  },
  (t) => [uniqueIndex("tax_adjustments_company_period_uq").on(t.companyId, t.period)],
);
