"use client";
import { useActionState } from "react";
import { createCompanyAction } from "@/app/panel/actions";
import { Alert, Field, Input, Select } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { REGIMES } from "@/modules/companies/domain/regimes";

export function CompanyForm({ portfolios, showFirmFields }: { portfolios: { id: string; name: string }[]; showFirmFields: boolean }) {
  const [state, action] = useActionState(createCompanyAction, undefined);
  const fe = state?.fieldErrors ?? {};
  return (
    <form action={action} className="grid gap-5 sm:grid-cols-2">
      <Field label="RUC" htmlFor="ruc" error={fe.ruc}>
        <Input id="ruc" name="ruc" defaultValue={state?.values?.ruc} inputMode="numeric" maxLength={11} required placeholder="20XXXXXXXXX" />
      </Field>
      <Field label="Régimen tributario" htmlFor="taxRegime" error={fe.taxRegime} hint="Define qué libros se muestran y cómo se calcula la renta.">
        <Select id="taxRegime" name="taxRegime" defaultValue={state?.values?.taxRegime ?? "RMT"}>
          {Object.entries(REGIMES).map(([k, r]) => <option key={k} value={k}>{r.name}</option>)}
        </Select>
      </Field>
      <Field label="Razón social" htmlFor="businessName" error={fe.businessName} className="sm:col-span-2">
        <Input id="businessName" name="businessName" defaultValue={state?.values?.businessName} required />
      </Field>
      {showFirmFields && (
        <>
          <Field label="Cartera" htmlFor="portfolioId">
            <Select id="portfolioId" name="portfolioId" defaultValue={state?.values?.portfolioId ?? ""}>
              <option value="">Sin cartera</option>
              {portfolios.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </Select>
          </Field>
          <Field label="Honorario mensual (S/)" htmlFor="monthlyFee" hint="Lo que cobras a este cliente. Solo lo ve tu equipo.">
            <Input id="monthlyFee" name="monthlyFee" defaultValue={state?.values?.monthlyFee} inputMode="decimal" placeholder="0.00" />
          </Field>
        </>
      )}
      {state?.error && <div className="sm:col-span-2"><Alert>{state.error}</Alert></div>}
      <div className="sm:col-span-2"><SubmitButton pendingText="Creando empresa…">Crear empresa</SubmitButton></div>
    </form>
  );
}
