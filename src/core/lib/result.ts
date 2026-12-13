/** Resultado estándar de las acciones de formulario. */
export type ActionState = {
  ok?: boolean;
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  message?: string;
  /** Valores enviados, para volver a mostrarlos si hubo error (React reinicia el formulario tras la acción). */
  values?: Record<string, string>;
} | undefined;

/** Adjunta lo que el usuario escribió (sin contraseñas) cuando la acción falla. */
export function keep(formData: FormData, state: ActionState): ActionState {
  if (!state || state.ok) return state;
  const values: Record<string, string> = {};
  formData.forEach((v, k) => {
    if (typeof v === "string" && !k.startsWith("$") && !/password/i.test(k)) values[k] = v;
  });
  return { ...state, values };
}

export class DomainError extends Error {}

export function zodFieldErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const out: Record<string, string[]> = {};
  for (const i of issues) {
    const k = String(i.path[0] ?? "_");
    (out[k] ??= []).push(i.message);
  }
  return out;
}
