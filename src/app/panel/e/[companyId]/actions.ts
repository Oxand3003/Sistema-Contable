"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireContext } from "@/core/auth/guards";
import { requireCompany } from "@/core/tenancy/companies";
import { runAction } from "@/core/lib/action";
import { toCents } from "@/core/lib/money";
import { periodFromDate } from "@/core/lib/period";
import { keep, zodFieldErrors, type ActionState } from "@/core/lib/result";
import {
  createCostCenter, createManualEntry, deleteDocument, deleteEntry, registerDocument, updatePostingRule, upsertLedgerAccount,
} from "@/modules/accounting/service";
import { saveAdjustments } from "@/modules/taxes/service";
import { updateCompany } from "@/modules/companies/service";

async function load(companyId: string) {
  const ctx = await requireContext();
  const company = await requireCompany(ctx, companyId);
  return { ctx, company, base: `/panel/e/${company.id}` };
}

const money = z.string().trim().regex(/^-?\d{1,13}(\.\d{1,2})?$/, "Importe no válido.");

const documentSchema = z.object({
  kind: z.enum(["sale", "purchase"]),
  docType: z.string().regex(/^\d{2}$/),
  series: z.string().trim().min(1, "Serie requerida.").max(4, "Máximo 4 caracteres."),
  number: z.string().trim().regex(/^\d{1,8}$/, "Número de 1 a 8 dígitos."),
  issueDate: z.iso.date("Fecha no válida."),
  counterpartyDocType: z.enum(["6", "1", "4", "7", "0"]),
  counterpartyDoc: z.string().trim().min(1, "Requerido.").max(15),
  counterpartyName: z.string().trim().min(2, "Requerido."),
  currency: z.enum(["PEN", "USD"]),
  exchangeRate: z.string().optional(),
  taxableBase: money,
  nonTaxed: money.optional().or(z.literal("")),
  ledgerAccountCode: z.string().optional(),
  costCenterId: z.string().optional(),
});

export async function registerDocumentAction(companyId: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const { ctx, company, base } = await load(companyId);
  const parsed = documentSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return keep(formData, { fieldErrors: zodFieldErrors(parsed.error.issues) });
  const d = parsed.data;
  const res = await runAction(async () => {
    await registerDocument(ctx, company, {
      ...d,
      exchangeRate: Number(d.exchangeRate || 1),
      taxableBase: toCents(d.taxableBase),
      nonTaxed: toCents(d.nonTaxed || 0),
    });
  });
  if (res?.error) return keep(formData, res);
  const path = `${base}/${d.kind === "sale" ? "ventas" : "compras"}`;
  revalidatePath(base, "layout");
  if (formData.get("_another")) return { ok: true, message: "Comprobante registrado. Puedes ingresar el siguiente." };
  redirect(`${path}?p=${periodFromDate(d.issueDate)}`);
}

export async function deleteDocumentAction(companyId: string, documentId: string) {
  const { ctx, company, base } = await load(companyId);
  await deleteDocument(ctx, company, documentId);
  revalidatePath(base, "layout");
}

const entrySchema = z.object({
  date: z.iso.date("Fecha no válida."),
  description: z.string().trim().min(3, "Describe la operación."),
  lines: z.array(z.object({ accountCode: z.string(), debit: z.string(), credit: z.string(), costCenterId: z.string().optional() })),
});

export async function createEntryAction(companyId: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const { ctx, company, base } = await load(companyId);
  const codes = formData.getAll("accountCode").map(String);
  const debits = formData.getAll("debit").map(String);
  const credits = formData.getAll("credit").map(String);
  const ccs = formData.getAll("costCenterId").map(String);
  const parsed = entrySchema.safeParse({
    date: formData.get("date"),
    description: formData.get("description"),
    lines: codes.map((accountCode, i) => ({ accountCode: accountCode.split(" ")[0].trim(), debit: debits[i], credit: credits[i], costCenterId: ccs[i] })),
  });
  if (!parsed.success) return keep(formData, { fieldErrors: zodFieldErrors(parsed.error.issues) });
  let period = "";
  const res = await runAction(async () => {
    const lines = parsed.data.lines
      .filter((l) => l.accountCode || l.debit || l.credit)
      .map((l) => ({ accountCode: l.accountCode, debit: toCents(l.debit), credit: toCents(l.credit), costCenterId: l.costCenterId || null }));
    const entry = await createManualEntry(ctx, company, { date: parsed.data.date, description: parsed.data.description, lines });
    period = entry.period;
  });
  if (res?.error) return keep(formData, res);
  revalidatePath(base, "layout");
  redirect(`${base}/asientos?p=${period}`);
}

export async function deleteEntryAction(companyId: string, entryId: string) {
  const { ctx, company, base } = await load(companyId);
  await deleteEntry(ctx, company, entryId);
  revalidatePath(base, "layout");
}

export async function upsertAccountAction(companyId: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const { ctx, company, base } = await load(companyId);
  const res = await runAction(async () => {
    await upsertLedgerAccount(ctx, company, {
      code: String(formData.get("code") ?? "").trim(),
      name: String(formData.get("name") ?? ""),
      postable: formData.get("postable") === "on",
    });
    return { ok: true, message: "Cuenta guardada." };
  });
  revalidatePath(`${base}/plan-contable`);
  return keep(formData, res);
}

export async function updateRuleAction(companyId: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const { ctx, company, base } = await load(companyId);
  const kind = formData.get("kind") === "sale" ? "sale" : "purchase";
  const res = await runAction(async () => {
    await updatePostingRule(ctx, company, kind, {
      baseAccountCode: String(formData.get("baseAccountCode")).trim(),
      igvAccountCode: String(formData.get("igvAccountCode")).trim(),
      counterpartAccountCode: String(formData.get("counterpartAccountCode")).trim(),
    });
    return { ok: true, message: "Regla actualizada." };
  });
  revalidatePath(`${base}/configuracion`);
  return keep(formData, res);
}

export async function createCostCenterAction(companyId: string, formData: FormData) {
  const { ctx, company, base } = await load(companyId);
  const code = String(formData.get("code") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const kind = String(formData.get("kind") ?? "cost_center");
  if (code && name) await createCostCenter(ctx, company, { code, name, kind });
  revalidatePath(`${base}/configuracion`);
}

export async function updateCompanyAction(companyId: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const { ctx, company, base } = await load(companyId);
  const regime = String(formData.get("taxRegime"));
  if (!["RER", "RMT", "RG"].includes(regime)) return { error: "Régimen no válido." };
  const res = await runAction(async () => {
    await updateCompany(ctx, company.id, {
      businessName: String(formData.get("businessName") ?? company.businessName),
      taxRegime: regime as "RER" | "RMT" | "RG",
      portfolioId: String(formData.get("portfolioId") ?? "") || null,
      monthlyFeeCents: toCents(String(formData.get("monthlyFee") || 0)),
    });
    return { ok: true, message: "Datos de la empresa actualizados." };
  });
  revalidatePath("/panel", "layout");
  revalidatePath(base, "layout");
  return keep(formData, res);
}

export async function saveAdjustmentsAction(companyId: string, period: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const { ctx, company, base } = await load(companyId);
  const res = await runAction(async () => {
    await saveAdjustments(ctx, company, period, {
      perceptions: toCents(String(formData.get("perceptions") || 0)),
      retentions: toCents(String(formData.get("retentions") || 0)),
      priorIgvCredit: toCents(String(formData.get("priorIgvCredit") || 0)),
      priorIrCredit: toCents(String(formData.get("priorIrCredit") || 0)),
    });
    return { ok: true };
  });
  revalidatePath(`${base}/impuestos`);
  return keep(formData, res);
}
