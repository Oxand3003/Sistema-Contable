"use client";
import { useActionState } from "react";
import { saveAdjustmentsAction } from "@/app/panel/e/[companyId]/actions";
import { Alert, Field, Input } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";

type Values = { perceptions: string; retentions: string; priorIgvCredit: string; priorIrCredit: string };

export function AdjustmentsForm({ companyId, period, values }: { companyId: string; period: string; values: Values }) {
  const [state, action] = useActionState(saveAdjustmentsAction.bind(null, companyId, period), undefined);
  return (
    <form action={action} className="grid items-end gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Field label="Saldo a favor IGV (mes anterior)" htmlFor="priorIgvCredit"><Input id="priorIgvCredit" name="priorIgvCredit" inputMode="decimal" defaultValue={values.priorIgvCredit} /></Field>
      <Field label="Percepciones del mes" htmlFor="perceptions"><Input id="perceptions" name="perceptions" inputMode="decimal" defaultValue={values.perceptions} /></Field>
      <Field label="Retenciones del mes" htmlFor="retentions"><Input id="retentions" name="retentions" inputMode="decimal" defaultValue={values.retentions} /></Field>
      <Field label="Saldo a favor de renta" htmlFor="priorIrCredit"><Input id="priorIrCredit" name="priorIrCredit" inputMode="decimal" defaultValue={values.priorIrCredit} /></Field>
      {state?.error && <div className="col-span-full"><Alert>{state.error}</Alert></div>}
      <div className="col-span-full sm:justify-self-end"><SubmitButton>Recalcular</SubmitButton></div>
    </form>
  );
}
