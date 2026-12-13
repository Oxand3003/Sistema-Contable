"use client";
import { BookOpen, Calculator, ReceiptText } from "lucide-react";
import { CodeInput, DecimalInput } from "./validated-input";
import { identityFormat, numberFormat, seriesFormat } from "@/modules/accounting/formats";
import { Card } from "@/components/ui/card";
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
  const [docType, setDocType] = useState("6");
  const identity = identityFormat(docType);
  const [base, setBase] = useState("");
  const [nonTaxed, setNonTaxed] = useState("");
  const [currency, setCurrency] = useState("PEN");
  const [fx, setFx] = useState("");
  const fe = state?.fieldErrors ?? {};
  // Tras "Guardar y registrar otro", limpia los importes (el resto del formulario lo reinicia React).
  useEffect(() => {
    if (state?.ok) { setBase(""); setNonTaxed(""); setDocType("6"); }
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
    <form action={action} className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_310px]">
      <input type="hidden" name="kind" value={kind} />
      <Card className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-6 sm:p-6">
        <h2 className="col-span-full flex items-center gap-2 text-base font-semibold tracking-tight">
          <ReceiptText className="size-[18px] text-primary" /> Datos del comprobante
        </h2>
        <Field label="Tipo" htmlFor="docType" className="col-span-full sm:col-span-2">
          <Select id="docType" name="docType" defaultValue={state?.values?.docType ?? "01"}>
            {Object.entries(DOC_TYPES).map(([k, v]) => <option key={k} value={k}>{k} · {v.name}</option>)}
          </Select>
        </Field>
        <Field label="Serie" htmlFor="series" error={fe.series}><CodeInput numeric={false} pattern={seriesFormat.source} id="series" name="series" defaultValue={state?.values?.series} required maxLength={4} placeholder="F001" className="uppercase" /></Field>
        <Field label="Número" htmlFor="number" error={fe.number}><CodeInput numeric pattern={numberFormat.source} maxLength={8} id="number" name="number" defaultValue={state?.values?.number} required inputMode="numeric" placeholder="123" /></Field>
        <Field label="Fecha de emisión" htmlFor="issueDate" error={fe.issueDate} className="col-span-full sm:col-span-2"><Input id="issueDate" name="issueDate" type="date" defaultValue={state?.values?.issueDate ?? today} required /></Field>

        <Field label={`Doc. ${party.toLowerCase()}`} htmlFor="counterpartyDocType" className="col-span-full sm:col-span-2">
          <Select id="counterpartyDocType" name="counterpartyDocType" value={docType} onChange={e => setDocType(e.target.value)}>
            <option value="6">RUC</option><option value="1">DNI</option><option value="4">Carné de extranjería</option><option value="7">Pasaporte</option><option value="0">Sin documento</option>
          </Select>
        </Field>
        <Field label="Número de documento" htmlFor="counterpartyDoc" error={docType === state?.values?.counterpartyDocType ? fe.counterpartyDoc : undefined} className="col-span-full sm:col-span-4">
          <CodeInput key={docType} id="counterpartyDoc" name="counterpartyDoc" numeric={identity.numeric}
            defaultValue={docType === state?.values?.counterpartyDocType ? state.values.counterpartyDoc : ""}
            pattern={identity.pattern.source} maxLength={identity.length} placeholder={identity.hint} title={identity.hint}
            disabled={docType === "0"} required={docType !== "0"} />
        </Field>
        <Field label={`Razón social del ${party.toLowerCase()}`} htmlFor="counterpartyName" error={fe.counterpartyName} className="col-span-full"><Input id="counterpartyName" name="counterpartyName" minLength={2} pattern={String.raw`.*[\p{L}\p{N}].*`} title="Ingresa el nombre o razón social." defaultValue={state?.values?.counterpartyName} required /></Field>

        <h2 className="col-span-full mt-1 flex items-center gap-2 border-t border-border pt-5 text-base font-semibold tracking-tight">
          <BookOpen className="size-[18px] text-primary" /> Importes y contabilización
        </h2>
        <Field label="Moneda" htmlFor="currency" className="col-span-full sm:col-span-2">
          <Select id="currency" name="currency" value={currency} onChange={(e) => setCurrency(e.target.value)}>
            <option value="PEN">Soles (S/)</option><option value="USD">Dólares (US$)</option>
          </Select>
        </Field>
        {currency === "USD" && (
          <Field label="Tipo de cambio" htmlFor="exchangeRate" error={fe.exchangeRate} hint="Venta SUNAT del día" className="col-span-full sm:col-span-2"><DecimalInput id="exchangeRate" name="exchangeRate" rate value={fx} onValue={setFx} placeholder="3.750" required /></Field>
        )}
        <Field label="Base imponible" htmlFor="taxableBase" error={fe.taxableBase} className="col-span-full sm:col-span-2"><DecimalInput id="taxableBase" name="taxableBase" value={base} onValue={setBase} required placeholder="0.00" /></Field>
        <Field label="No gravado / exonerado" htmlFor="nonTaxed" error={fe.nonTaxed} className="col-span-full sm:col-span-2"><DecimalInput id="nonTaxed" name="nonTaxed" value={nonTaxed} onValue={setNonTaxed} placeholder="0.00" /></Field>

        <Field label={kind === "sale" ? "Cuenta de ingreso" : "Cuenta de gasto o compra"} htmlFor="ledgerAccountCode" error={fe.ledgerAccountCode} className="col-span-full sm:col-span-4" hint="Por defecto, la de tu regla contable.">
          <Select id="ledgerAccountCode" name="ledgerAccountCode" defaultValue={state?.values?.ledgerAccountCode ?? defaultAccount}>
            {accounts.map((a) => <option key={a.code} value={a.code}>{a.code} · {a.name}</option>)}
          </Select>
        </Field>
        <Field label="Centro de costo" htmlFor="costCenterId" className="col-span-full sm:col-span-2">
          <Select id="costCenterId" name="costCenterId" defaultValue={state?.values?.costCenterId ?? ""}>
            <option value="">Ninguno</option>
            {costCenters.map((c) => <option key={c.id} value={c.id}>{c.code} · {c.name}</option>)}
          </Select>
        </Field>
      </Card>

      <aside className="glass space-y-5 rounded-2xl border border-border p-4 sm:p-5 xl:sticky xl:top-20">
        <h2 className="flex items-center gap-2 border-b border-border pb-4 text-base font-semibold tracking-tight">
          <Calculator className="size-[18px] text-primary" /> Resumen en soles
        </h2>
        <dl className="tabular space-y-3 text-[15px]">
          <Row k="Base imponible" v={preview?.taxableBase} />
          <Row k="IGV 18%" v={preview?.igv} />
          <Row k="No gravado" v={preview?.nonTaxed} />
          <div className="border-t border-dashed border-[var(--control-border)] pt-4 text-primary"><Row k="Total" v={preview?.total} strong /></div>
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
    <div className={`flex flex-wrap items-baseline justify-between gap-1 ${strong ? "text-xl font-semibold tracking-tight" : ""}`}>
      <dt className={strong ? "" : "text-muted"}>{k}</dt>
      <dd className="ml-auto wrap-anywhere">{v === undefined ? "—" : formatMoney(v)}</dd>
    </div>
  );
}
