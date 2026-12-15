"use client";
import { useActionState, useState } from "react";
import styles from "./accounting-tables.module.css";
import { DecimalInput } from "./validated-input";
import { Plus, X } from "lucide-react";
import { createEntryAction } from "@/app/panel/e/[companyId]/actions";
import { Alert, Field, Input, Select } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { formatMoney, toCents } from "@/core/lib/money";
import { cn } from "@/core/lib/cn";

type Line = { id: number; accountCode: string; debit: string; credit: string; costCenterId: string };
const safe = (v: string) => { try { return toCents(v || 0); } catch { return 0; } };

export function EntryForm({ companyId, accounts, costCenters, today }: { companyId: string; accounts: { code: string; name: string }[]; costCenters: { id: string; code: string; name: string }[]; today: string }) {
  const [state, action] = useActionState(createEntryAction.bind(null, companyId), undefined);
  const [lines, setLines] = useState<Line[]>([
    { id: 1, accountCode: "", debit: "", credit: "", costCenterId: "" },
    { id: 2, accountCode: "", debit: "", credit: "", costCenterId: "" },
  ]);
  const update = (id: number, patch: Partial<Line>) => setLines((ls) => ls.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  const debit = lines.reduce((a, l) => a + safe(l.debit), 0);
  const credit = lines.reduce((a, l) => a + safe(l.credit), 0);
  const diff = debit - credit;
  const fe = state?.fieldErrors ?? {};

  return (
    <form action={action} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
        <Field label="Fecha" htmlFor="date" error={fe.date}><Input id="date" name="date" type="date" defaultValue={state?.values?.date ?? today} required /></Field>
        <Field label="Glosa" htmlFor="description" error={fe.description}><Input id="description" name="description" minLength={3} pattern={String.raw`.*[\p{L}\p{N}].*`} title="Describe la operación con al menos tres caracteres." defaultValue={state?.values?.description} required placeholder="Ej.: Aporte de capital en efectivo" /></Field>
      </div>

      <datalist id="accounts">{accounts.map((a) => <option key={a.code} value={a.code} label={a.name} />)}</datalist>
      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className={`${styles.rows} ${styles.entry} w-full text-sm`}>
          <thead className="bg-surface-2 text-[13px] text-muted [&_th]:font-semibold">
            <tr><th className="px-3 py-3 text-left">Cuenta</th>{costCenters.length > 0 && <th className="px-3 py-2 text-left">C. costo</th>}<th className="w-40 px-3 py-3 text-right text-num-debit">Debe</th><th className="w-40 px-3 py-3 text-right text-num-credit">Haber</th><th className="w-10" /></tr>
          </thead>
          <tbody className="divide-y divide-border">
            {lines.map((l) => (
              <tr key={l.id}>
                <td className="px-2 py-1.5">
                  <Input name="accountCode" aria-label="Cuenta" list="accounts" value={l.accountCode}
                    required={!!(l.debit || l.credit)} placeholder="Código o nombre"
                    onChange={e => {
                      const value = e.target.value;
                      if (value && !/^\d{1,10}$/.test(value) && !accounts.some(a => a.name.toLowerCase().includes(value.toLowerCase()))) return;
                      const valid = !value || accounts.some(a => a.code === value);
                      e.target.setCustomValidity(valid ? "" : "Selecciona una cuenta del plan contable.");
                      update(l.id, { accountCode: value });
                    }} />
                  {l.accountCode && (
                    <p className="mt-1 text-xs text-muted">{accounts.find(a => a.code === l.accountCode)?.name ?? "Selecciona una cuenta de la lista."}</p>
                  )}
                  {!costCenters.length && <input type="hidden" name="costCenterId" value="" />}
                </td>
                {costCenters.length > 0 && (
                  <td className="px-2 py-1.5">
                    <Select name="costCenterId" aria-label="Centro de costo" value={l.costCenterId} onChange={(e) => update(l.id, { costCenterId: e.target.value })}>
                      <option value="">—</option>{costCenters.map((c) => <option key={c.id} value={c.id}>{c.code}</option>)}
                    </Select>
                  </td>
                )}
                <td className="px-2 py-1.5 text-num-debit" data-label="Debe"><DecimalInput name="debit" aria-label="Debe" className="text-right tabular" value={l.debit} onValue={value => update(l.id, { debit: value, credit: value ? "" : l.credit })} placeholder="0.00" /></td>
                <td className="px-2 py-1.5 text-num-credit" data-label="Haber"><DecimalInput name="credit" aria-label="Haber" className="text-right tabular" value={l.credit} onValue={value => update(l.id, { credit: value, debit: value ? "" : l.debit })} placeholder="0.00" /></td>
                <td className="pr-2">
                  {lines.length > 2 && <button type="button" onClick={() => setLines((ls) => ls.filter((x) => x.id !== l.id))} className="grid size-8 cursor-pointer place-items-center rounded-md text-muted hover:text-danger" aria-label="Quitar línea"><X className="size-4" /></button>}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t border-border bg-surface-2/40 font-semibold">
            <tr>
              <td className="px-3 py-2" colSpan={costCenters.length > 0 ? 2 : 1}>
                <Button type="button" variant="ghost" size="sm" onClick={() => setLines((ls) => [...ls, { id: Date.now(), accountCode: "", debit: "", credit: "", costCenterId: "" }])}><Plus className="size-4" /> Agregar línea</Button>
              </td>
              <td className="tabular px-3 py-3 text-right text-num-debit" data-label="Total Debe">{formatMoney(debit, { symbol: false })}</td>
              <td className="tabular px-3 py-3 text-right text-num-credit" data-label="Total Haber">{formatMoney(credit, { symbol: false })}</td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className={cn("text-[15px] font-medium", diff === 0 && debit > 0 ? "text-success" : debit > 0 ? "text-num-negative" : "text-muted")}>
          {debit === 0 ? "Ingresa los importes del asiento." : diff === 0 ? "✓ El asiento cuadra." : `Diferencia: ${formatMoney(Math.abs(diff))} ${diff > 0 ? "en el Debe" : "en el Haber"}`}
        </p>
        <SubmitButton className="max-sm:w-full">Registrar asiento</SubmitButton>
      </div>
      {fe.lines && <Alert>{fe.lines[0]}</Alert>}
      {state?.error && <Alert>{state.error}</Alert>}
    </form>
  );
}
