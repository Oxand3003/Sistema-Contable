"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createSession, destroySession } from "@/core/auth/session";
import { runAction } from "@/core/lib/action";
import { keep, zodFieldErrors, type ActionState } from "@/core/lib/result";
import { authenticate, signUp } from "@/modules/identity/service";
import { isPlanCode } from "@/modules/billing/plans";

const signUpSchema = z.object({
  accountName: z.string().trim().min(2, "Ingresa el nombre de tu empresa o estudio."),
  name: z.string().trim().min(2, "Ingresa tu nombre."),
  email: z.email("Correo no válido."),
  password: z.string().min(8, "Mínimo 8 caracteres."),
  planCode: z.string().refine(isPlanCode, "Elige un plan."),
});

export async function signUpAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = signUpSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return keep(formData, { fieldErrors: zodFieldErrors(parsed.error.issues) });
  const res = await runAction(async () => {
    const { userId, accountId } = await signUp(parsed.data);
    await createSession(userId, accountId);
  });
  if (res?.error) return keep(formData, res);
  redirect("/panel/empresas/nueva?bienvenida=1");
}

export async function signInAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const res = await runAction(async () => {
    const { userId, accountId } = await authenticate(email, password);
    await createSession(userId, accountId);
  });
  if (res?.error) return keep(formData, res);
  redirect("/panel");
}

export async function signOutAction() {
  await destroySession();
  redirect("/ingresar");
}
