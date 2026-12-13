"use client";
import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { requestQuote } from "@/app/(marketing)/actions";
import { Alert, Field, Input, Select } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { PLAN_LIST } from "@/modules/billing/plans";

export function QuoteForm({ plan }: { plan?: string }) {
  const [state, action] = useActionState(requestQuote, undefined);
  if (state?.ok)
    return (
      <div className="flex flex-col items-center py-10 text-center">
        <CheckCircle2 className="size-12 text-success" />
        <p className="mt-4 font-medium">{state.message}</p>
      </div>
    );
  const fe = state?.fieldErrors ?? {};
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <Field label="Nombre completo" htmlFor="name" error={fe.name} className="sm:col-span-2">
        <Input id="name" name="name" defaultValue={state?.values?.name} autoComplete="name" required />
      </Field>
      <Field label="RUC" htmlFor="ruc" error={fe.ruc}>
        <Input id="ruc" name="ruc" defaultValue={state?.values?.ruc} inputMode="numeric" maxLength={11} required />
      </Field>
      <Field label="Teléfono" htmlFor="phone" error={fe.phone}>
        <Input id="phone" name="phone" defaultValue={state?.values?.phone} type="tel" autoComplete="tel" required />
      </Field>
      <Field label="Correo electrónico" htmlFor="email" error={fe.email}>
        <Input id="email" name="email" defaultValue={state?.values?.email} type="email" autoComplete="email" required />
      </Field>
      <Field label="Plan de interés" htmlFor="planCode">
        <Select id="planCode" name="planCode" defaultValue={state?.values?.planCode ?? plan ?? ""}>
          <option value="">Aún no lo sé</option>
          {PLAN_LIST.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}
        </Select>
      </Field>
      {state?.error && <div className="sm:col-span-2"><Alert>{state.error}</Alert></div>}
      <SubmitButton className="sm:col-span-2" pendingText="Enviando…">Solicitar cotización</SubmitButton>
    </form>
  );
}
