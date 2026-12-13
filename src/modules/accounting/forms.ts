import { z } from "zod";
import { identityFormat, moneyFormat, numberFormat, rateFormat, seriesFormat } from "./formats";

const money = z.string().trim().regex(moneyFormat, "Usa un importe positivo o cero con hasta dos decimales.");
const optionalMoney = money.or(z.literal(""));

export const documentSchema = z.object({
  kind: z.enum(["sale", "purchase"]),
  docType: z.string().regex(/^\d{2}$/),
  series: z.string().trim().regex(seriesFormat, "Serie de 1 a 4 letras o números."),
  number: z.string().trim().regex(numberFormat, "Número de 1 a 8 dígitos."),
  issueDate: z.iso.date("Fecha no válida."),
  counterpartyDocType: z.enum(["6", "1", "4", "7", "0"]),
  counterpartyDoc: z.string().trim().default(""),
  counterpartyName: z.string().trim().min(2, "Ingresa el nombre o razón social.").regex(/[\p{L}\p{N}]/u, "Ingresa un nombre válido."),
  currency: z.enum(["PEN", "USD"]),
  exchangeRate: z.string().optional(),
  taxableBase: money,
  nonTaxed: optionalMoney.optional(),
  ledgerAccountCode: z.string().regex(/^\d{2,10}$/, "Selecciona una cuenta válida.").or(z.literal("")).optional(),
  costCenterId: z.string().optional(),
}).superRefine((data, ctx) => {
  const format = identityFormat(data.counterpartyDocType);
  if (!format.pattern.test(data.counterpartyDoc)) {
    ctx.addIssue({ code: "custom", path: ["counterpartyDoc"], message: format.hint });
  }
  if (data.currency === "USD" && (!rateFormat.test(data.exchangeRate ?? "") || Number(data.exchangeRate) <= 0)) {
    ctx.addIssue({ code: "custom", path: ["exchangeRate"], message: "Ingresa un tipo de cambio mayor que cero con hasta tres decimales." });
  }
});

export const entrySchema = z.object({
  date: z.iso.date("Fecha no válida."),
  description: z.string().trim().min(3, "Describe la operación.").regex(/[\p{L}\p{N}]/u, "Describe la operación."),
  lines: z.array(z.object({
    accountCode: z.string().regex(/^\d{2,10}$/, "Selecciona una cuenta válida.").or(z.literal("")),
    debit: optionalMoney,
    credit: optionalMoney,
    costCenterId: z.string().optional(),
  }).refine(l => l.accountCode || !(l.debit || l.credit), "Elige una cuenta para cada importe.")),
});
