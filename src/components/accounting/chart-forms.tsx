"use client";
import { useActionState } from "react";
import { updateCompanyAction, updateRuleAction, upsertAccountAction } from "@/app/panel/e/[companyId]/actions";
import { Alert, Field, Input, Select } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { REGIMES } from "@/modules/companies/domain/regimes";

export function AccountForm({ companyId }: { companyId: string }) {
  const [state, action] = useActionState(upsertAccountAction.bind(null, companyId), undefined);
  return (
    <form action={action} className="space-y-4">
      <Field label="Código" htmlFor="code" hint="Si ya existe, se actualiza su nombre."><Input id="code" name="code" defaultValue={state?.values?.code} inputMode="numeric" required placeholder="63111" /></Field>
      <Field label="Denominación" htmlFor="name"><Input id="name" name="name" defaultValue={state?.values?.name} required /></Field>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="postable" defaultChecked className="accent-[var(--primary)]" /> Recibe movimientos (cuenta de detalle)</label>
      {state?.error && <Alert>{state.error}</Alert>}
      {state?.message && <Alert tone="success">{state.message}</Alert>}
      <SubmitButton>Guardar cuenta</SubmitButton>
    </form>
  );
}

type Rule = { kind: "sale" | "purchase"; baseAccountCode: string; igvAccountCode: string; counterpartAccountCode: string };

export function RuleForm({ companyId, rule }: { companyId: string; rule: Rule }) {
  const [state, action] = useActionState(updateRuleAction.bind(null, companyId), undefined);
  const sale = rule.kind === "sale";
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="kind" value={rule.kind} />
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={sale ? "Ingreso (Haber)" : "Gasto/compra (Debe)"} htmlFor={`b-${rule.kind}`}><Input id={`b-${rule.kind}`} name="baseAccountCode" defaultValue={state?.values?.baseAccountCode ?? rule.baseAccountCode} /></Field>
        <Field label={sale ? "IGV (Haber)" : "IGV (Debe)"} htmlFor={`i-${rule.kind}`}><Input id={`i-${rule.kind}`} name="igvAccountCode" defaultValue={state?.values?.igvAccountCode ?? rule.igvAccountCode} /></Field>
        <Field label={sale ? "Por cobrar (Debe)" : "Por pagar (Haber)"} htmlFor={`c-${rule.kind}`}><Input id={`c-${rule.kind}`} name="counterpartAccountCode" defaultValue={state?.values?.counterpartAccountCode ?? rule.counterpartAccountCode} /></Field>
      </div>
      {state?.error && <Alert>{state.error}</Alert>}
      {state?.message && <Alert tone="success">{state.message}</Alert>}
      <SubmitButton variant="secondary" size="sm">Guardar regla</SubmitButton>
    </form>
  );
}

export function CompanySettingsForm({ companyId, company, portfolios, showFirmFields }: {
  companyId: string; company: { businessName: string; taxRegime: string; portfolioId: string | null; monthlyFee: string };
  portfolios: { id: string; name: string }[]; showFirmFields: boolean;
}) {
  const [state, action] = useActionState(updateCompanyAction.bind(null, companyId), undefined);
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <Field label="Razón social" htmlFor="businessName" className="sm:col-span-2"><Input id="businessName" name="businessName" defaultValue={state?.values?.businessName ?? company.businessName} required /></Field>
      <Field label="Régimen tributario" htmlFor="taxRegime">
        <Select id="taxRegime" name="taxRegime" defaultValue={state?.values?.taxRegime ?? company.taxRegime}>
          {Object.entries(REGIMES).map(([k, r]) => <option key={k} value={k}>{r.name}</option>)}
        </Select>
      </Field>
      {showFirmFields && (
        <>
          <Field label="Cartera" htmlFor="portfolioId">
            <Select id="portfolioId" name="portfolioId" defaultValue={state?.values?.portfolioId ?? company.portfolioId ?? ""}>
              <option value="">Sin cartera</option>
              {portfolios.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </Select>
          </Field>
          <Field label="Honorario mensual (S/)" htmlFor="monthlyFee"><Input id="monthlyFee" name="monthlyFee" inputMode="decimal" defaultValue={state?.values?.monthlyFee ?? company.monthlyFee} /></Field>
        </>
      )}
      {state?.error && <div className="sm:col-span-2"><Alert>{state.error}</Alert></div>}
      {state?.message && <div className="sm:col-span-2"><Alert tone="success">{state.message}</Alert></div>}
      <div className="sm:col-span-2"><SubmitButton>Guardar cambios</SubmitButton></div>
    </form>
  );
}
