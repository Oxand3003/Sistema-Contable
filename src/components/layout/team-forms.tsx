"use client";
import { useActionState } from "react";
import { addMemberAction, changePlanAction } from "@/app/panel/actions";
import { Alert, Field, Input, Select } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";

export function AddMemberForm({ disabledReason }: { disabledReason?: string }) {
  const [state, action] = useActionState(addMemberAction, undefined);
  const fe = state?.fieldErrors ?? {};
  if (disabledReason)
    return (
      <div className="space-y-3">
        {state?.message && <Alert tone="success">{state.message}</Alert>}
        <Alert tone="info">{disabledReason}</Alert>
      </div>
    );
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <Field label="Nombre" htmlFor="m-name" error={fe.name}><Input id="m-name" name="name" defaultValue={state?.values?.name} required /></Field>
      <Field label="Correo" htmlFor="m-email" error={fe.email}><Input id="m-email" name="email" defaultValue={state?.values?.email} type="email" required /></Field>
      <Field label="Contraseña temporal" htmlFor="m-pass" error={fe.password}><Input id="m-pass" name="password" type="text" minLength={8} required /></Field>
      <Field label="Rol" htmlFor="m-role" hint="El asistente solo ve las empresas que le asignes.">
        <Select id="m-role" name="role" defaultValue={state?.values?.role ?? "assistant"}>
          <option value="assistant">Asistente</option>
          <option value="accountant">Contador</option>
        </Select>
      </Field>
      {state?.error && <div className="sm:col-span-2"><Alert>{state.error}</Alert></div>}
      {state?.message && <div className="sm:col-span-2"><Alert tone="success">{state.message}</Alert></div>}
      <div className="sm:col-span-2 sm:justify-self-end"><SubmitButton>Agregar al equipo</SubmitButton></div>
    </form>
  );
}

export function ChangePlanButton({ planCode, label, variant }: { planCode: string; label: string; variant: "primary" | "secondary" }) {
  const [state, action] = useActionState(changePlanAction, undefined);
  return (
    <form action={action} className="grid gap-2">
      <input type="hidden" name="planCode" value={planCode} />
      <SubmitButton variant={variant} pendingText="Cambiando…">{label}</SubmitButton>
      {state?.error && <Alert>{state.error}</Alert>}
    </form>
  );
}
