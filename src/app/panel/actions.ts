"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireContext } from "@/core/auth/guards";
import { runAction } from "@/core/lib/action";
import { toCents } from "@/core/lib/money";
import { keep, zodFieldErrors, type ActionState } from "@/core/lib/result";
import { createCompany, createPortfolio } from "@/modules/companies/service";
import { addMember, setAssignments } from "@/modules/identity/service";
import { changePlan } from "@/modules/billing/service";

const companySchema = z.object({
  ruc: z.string().trim().regex(/^\d{11}$/, "El RUC tiene 11 dígitos."),
  businessName: z.string().trim().min(2, "Ingresa la razón social."),
  taxRegime: z.enum(["RER", "RMT", "RG"], { message: "Elige el régimen." }),
  portfolioId: z.string().optional(),
  monthlyFee: z.string().optional(),
});

export async function createCompanyAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const ctx = await requireContext();
  const parsed = companySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return keep(formData, { fieldErrors: zodFieldErrors(parsed.error.issues) });
  let id = "";
  const res = await runAction(async () => {
    const company = await createCompany(ctx, { ...parsed.data, monthlyFeeCents: toCents(parsed.data.monthlyFee || 0) });
    id = company.id;
  });
  if (res?.error) return keep(formData, res);
  revalidatePath("/panel", "layout");
  redirect(`/panel/e/${id}`);
}

export async function createPortfolioAction(formData: FormData) {
  const ctx = await requireContext();
  const name = String(formData.get("name") ?? "").trim();
  if (name) await createPortfolio(ctx, name);
  revalidatePath("/panel");
}

const memberSchema = z.object({
  name: z.string().trim().min(2, "Ingresa el nombre."),
  email: z.email("Correo no válido."),
  password: z.string().min(8, "Mínimo 8 caracteres."),
  role: z.enum(["accountant", "assistant"]),
});

export async function addMemberAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const ctx = await requireContext();
  const parsed = memberSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return keep(formData, { fieldErrors: zodFieldErrors(parsed.error.issues) });
  const res = await runAction(async () => {
    await addMember(ctx, parsed.data);
    return { ok: true, message: `Listo. ${parsed.data.name} ya puede ingresar con su correo y la contraseña temporal.` };
  });
  revalidatePath("/panel/equipo");
  return keep(formData, res);
}

export async function setAssignmentsAction(formData: FormData) {
  const ctx = await requireContext();
  await setAssignments(ctx, String(formData.get("membershipId")), formData.getAll("companyIds").map(String));
  revalidatePath("/panel/equipo");
}

export async function changePlanAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const ctx = await requireContext();
  let url: string | null = null;
  const res = await runAction(async () => {
    url = (await changePlan(ctx, String(formData.get("planCode")))).checkoutUrl;
    return { ok: true, message: "Plan actualizado." };
  });
  if (url) redirect(url);
  revalidatePath("/panel", "layout");
  return keep(formData, res);
}
