"use server";
import { z } from "zod";
import { runAction } from "@/core/lib/action";
import { keep, zodFieldErrors, type ActionState } from "@/core/lib/result";
import { createQuoteRequest } from "@/modules/marketing/service";

const schema = z.object({
  name: z.string().trim().min(2, "Ingresa tu nombre."),
  ruc: z.string().trim().regex(/^\d{11}$/, "El RUC tiene 11 dígitos."),
  email: z.email("Correo no válido."),
  phone: z.string().trim().regex(/^[+\d\s-]{7,15}$/, "Teléfono no válido."),
  planCode: z.string().optional(),
});

/** Formulario de cotización (RF40). */
export async function requestQuote(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return keep(formData, { fieldErrors: zodFieldErrors(parsed.error.issues) });
  const res = await runAction(async () => {
    await createQuoteRequest(parsed.data);
    return { ok: true, message: "Recibimos tus datos. Te escribiremos al correo que dejaste." };
  });
  return keep(formData, res);
}
