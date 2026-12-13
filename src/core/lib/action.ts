import "server-only";
import { unstable_rethrow } from "next/navigation";
import { ForbiddenError } from "@/core/auth/guards";
import { DomainError, type ActionState } from "./result";

/** Envuelve una server action: convierte errores de negocio en mensajes para el formulario. */
export async function runAction(fn: () => Promise<ActionState | void>): Promise<ActionState> {
  try {
    return (await fn()) ?? { ok: true };
  } catch (e) {
    unstable_rethrow(e); // deja pasar redirect() y notFound()
    if (e instanceof DomainError || e instanceof ForbiddenError) return { error: e.message };
    console.error(e);
    return { error: "Ocurrió un error inesperado. Inténtalo de nuevo." };
  }
}
