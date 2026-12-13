"use client";
import { useActionState, useEffect, useMemo, useState } from "react";
import { registerDocumentAction } from "@/app/panel/e/[companyId]/actions";
import { Alert, Field, Input, Select } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { amountsFromBase, DOC_TYPES } from "@/modules/accounting/domain/documents";
import { formatMoney, toCents } from "@/core/lib/money";

type Opt = { code: string; name: string };

export function DocumentForm({
  companyId, kind, accounts, defaultAccount, costCenters, today,
}: { companyId: string; kind: "sale" | "purchase"; accounts: Opt[]; defaultAccount: string; costCenters: { id: string; code: string; name: string }[]; today: string }) {
  const [state, action] = useActionState(registerDocumentAction.bind(null, companyId), undefined);
  const [base, setBase] = useState("");
  const [nonTaxed, setNonTaxed] = useState("");
  const [currency, setCurrency] = useState("PEN");
  const [fx, setFx] = useState("");
  const fe = state?.fieldErrors ?? {};
  // Tras "Guardar y registrar otro", limpia los importes (el resto del formulario lo reinicia React).
  useEffect(() => {
    if (state?.ok) { setBase(""); setNonTaxed(""); }
  }, [state]);

  const preview = useMemo(() => {
    try {
      const rate = currency === "PEN" ? 1 : Number(fx || 0);
      return amountsFromBase(Math.round(toCents(base || 0) * rate), Math.round(toCents(nonTaxed || 0) * rate));
    } catch {
      return null;
    }
  }, [base, nonTaxed, currency, fx]);

  const party = kind === "sale" ? "Cliente" : "Proveedor";
  return (
    <form action={action} className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <input type="hidden" name="kind" value={kind} />
      <div className="grid gap-4 sm:grid-cols-6">
        <Field label="Tipo" htmlFor="docType" className="sm:col-span-2">
          <Select id="docType" name="docType" defaultValue={state?.values?.docType ?? "01"}>
            {Object.entries(DOC_TYPES).map(([k, v]) => <option key={k} value={k}>{k} · {v.name}</option>)}
          </Select>
        </Field>
        <Field label="Serie" htmlFor="series" error={fe.series}><Input id="series" name="series" defaultValue={state?.values?.series} required maxLength={4} placeholder="F001" className="uppercase" /></Field>
        <Field label="Número" htmlFor="number" error={fe.number}><Input id="number" name="number" defaultValue={state?.values?.number} required inputMode="numeric" placeholder="123" /></Field>
        <Field label="Fecha de emisión" htmlFor="issueDate" error={fe.issueDate} className="sm:col-span-2"><Input id="issueDate" name="issueDate" type="date" defaultValue={state?.values?.issueDate ?? today} required /></Field>

        <Field label={`Doc. ${party.toLowerCase()}`} htmlFor="counterpartyDocType" className="sm:col-span-2">
          <Select id="counterpartyDocType" name="counterpartyDocType" defaultValue={state?.values?.counterpartyDocType ?? "6"}>
            <option value="6">RUC</option><option value="1">DNI</option><option value="4">Carné de extranjería</option><option value="7">Pasaporte</option><option value="0">Sin documento</option>
          </Select>
        </Field>
        <Field label="Número de documento" htmlFor="counterpartyDoc" error={fe.counterpartyDoc} className="sm:col-span-4"><Input id="counterpartyDoc" name="counterpartyDoc" defaultValue={state?.values?.counterpartyDoc} required inputMode="numeric" /></Field>
        <Field label={`Razón social del ${party.toLowerCase()}`} htmlFor="counterpartyName" error={fe.counterpartyName} className="sm:col-span-6"><Input id="counterpartyName" name="counterpartyName" defaultValue={state?.values?.counterpartyName} required /></Field>

        <Field label="Moneda" htmlFor="currency" className="sm:col-span-2">
          <Select id="currency" name="currency" value={currency} onChange={(e) => setCurrency(e.target.value)}>
            <option value="PEN">Soles (S/)</option><option value="USD">Dólares (US$)</option>
          </Select>
        </Field>
        {currency === "USD" && (
          <Field label="Tipo de cambio" htmlFor="exchangeRate" hint="Venta SUNAT del día" className="sm:col-span-2"><Input id="exchangeRate" name="exchangeRate" inputMode="decimal" value={fx} onChange={(e) => setFx(e.target.value)} placeholder="3.750" required /></Field>
        )}
        <Field label="Base imponible" htmlFor="taxableBase" error={fe.taxableBase} className="sm:col-span-2"><Input id="taxableBase" name="taxableBase" inputMode="decimal" value={base} onChange={(e) => setBase(e.target.value)} required placeholder="0.00" /></Field>
        <Field label="No gravado / exonerado" htmlFor="nonTaxed" error={fe.nonTaxed} className="sm:col-span-2"><Input id="nonTaxed" name="nonTaxed" inputMode="decimal" value={nonTaxed} onChange={(e) => setNonTaxed(e.target.value)} placeholder="0.00" /></Field>

        <Field label={kind === "sale" ? "Cuenta de ingreso" : "Cuenta de gasto o compra"} htmlFor="ledgerAccountCode" className="sm:col-span-4" hint="Por defecto, la de tu regla contable.">
          <Select id="ledgerAccountCode" name="ledgerAccountCode" defaultValue={state?.values?.ledgerAccountCode ?? defaultAccount}>
            {accounts.map((a) => <option key={a.code} value={a.code}>{a.code} · {a.name}</option>)}
          </Select>
        </Field>
        <Field label="Centro de costo" htmlFor="costCenterId" className="sm:col-span-2">
          <Select id="costCenterId" name="costCenterId" defaultValue={state?.values?.costCenterId ?? ""}>
            <option value="">Ninguno</option>
            {costCenters.map((c) => <option key={c.id} value={c.id}>{c.code} · {c.name}</option>)}
          </Select>
        </Field>
      </div>

      <aside className="h-fit space-y-5 rounded-2xl border border-border bg-surface-2/60 p-6 lg:sticky lg:top-24">
        <p className="text-base font-semibold">Resumen en soles</p>
        <dl className="tabular space-y-3 text-[15px]">
          <Row k="Base imponible" v={preview?.taxableBase} />
          <Row k="IGV 18%" v={preview?.igv} />
          <Row k="No gravado" v={preview?.nonTaxed} />
          <div className="border-t border-border pt-2"><Row k="Total" v={preview?.total} strong /></div>
        </dl>
        {state?.error && <Alert>{state.error}</Alert>}
        {state?.message && <Alert tone="success">{state.message}</Alert>}
        <div className="grid gap-2">
          <SubmitButton>Registrar y generar asiento</SubmitButton>
          <SubmitButton variant="secondary" name="_another" value="1">Guardar y registrar otro</SubmitButton>
        </div>
      </aside>
    </form>
  );
}

function Row({ k, v, strong }: { k: string; v?: number; strong?: boolean }) {
  return (
    <div className={`flex justify-between ${strong ? "text-lg font-semibold" : ""}`}>
      <dt className={strong ? "" : "text-muted"}>{k}</dt>
      <dd>{v === undefined ? "—" : formatMoney(v)}</dd>
    </div>
  );
}
