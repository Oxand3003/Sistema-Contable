import { date, numeric, pgTable, text } from "drizzle-orm/pg-core";
import { createdAt, id } from "./_shared";

/** Tipo de cambio diario publicado por SUNAT (RF17). Dato global, no pertenece a ninguna cuenta. */
export const exchangeRates = pgTable("exchange_rates", {
  date: date("date").primaryKey(),
  buy: numeric("buy", { precision: 10, scale: 3 }).notNull(),
  sell: numeric("sell", { precision: 10, scale: 3 }).notNull(),
  source: text("source").notNull().default("manual"),
});

/** Solicitudes de cotización del sitio público (RF40). */
export const quoteRequests = pgTable("quote_requests", {
  id: id(),
  name: text("name").notNull(),
  ruc: text("ruc").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  planCode: text("plan_code"),
  createdAt: createdAt(),
});
