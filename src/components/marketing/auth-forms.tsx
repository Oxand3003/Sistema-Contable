"use client";
import Link from "next/link";
import { useActionState } from "react";
import { signInAction, signUpAction } from "@/app/(auth)/actions";
import { Alert, Field, Input } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { PLAN_LIST } from "@/modules/billing/plans";
import { formatMoney } from "@/core/lib/money";
import { cn } from "@/core/lib/cn";

export function SignInForm() {
  const [state, action] = useActionState(signInAction, undefined);
  return (
    <form action={action} className="space-y-4">
      <Field label="Correo electrónico" htmlFor="email">
        <Input id="email" name="email" defaultValue={state?.values?.email} type="email" autoComplete="email" required autoFocus />
      </Field>
      <Field label="Contraseña" htmlFor="password">
        <Input id="password" name="password" type="password" autoComplete="current-password" required />
      </Field>
      {state?.error && <Alert>{state.error}</Alert>}
      <SubmitButton className="mt-1 h-11 w-full" pendingText="Ingresando…">Ingresar</SubmitButton>
      <p className="text-center text-sm text-muted">
        ¿No tienes cuenta? <Link href="/registro" className="font-medium text-primary hover:underline">Crea una</Link>
      </p>
    </form>
  );
}

export function SignUpForm({ plan = "estudio" }: { plan?: string }) {
  const [state, action] = useActionState(signUpAction, undefined);
  const fe = state?.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-4">
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Plan</legend>
        <div className="grid grid-cols-3 gap-2">
          {PLAN_LIST.map((p) => (
            <label key={p.code} className="cursor-pointer">
              <input type="radio" name="planCode" value={p.code} defaultChecked={p.code === plan} className="peer sr-only" />
              <span className={cn("flex flex-col rounded-lg border border-border bg-surface px-1.5 py-3 text-center transition peer-checked:border-primary peer-checked:bg-primary-soft peer-checked:text-primary-soft-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring")}>
                <span className="text-sm font-medium">{p.name}</span>
                <span className="tabular text-xs text-muted">{formatMoney(p.priceCents).replace(".00", "")}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <Field label="Empresa o estudio contable" htmlFor="accountName" error={fe.accountName}>
        <Input id="accountName" name="accountName" defaultValue={state?.values?.accountName} required placeholder="Ej.: Estudio Contable Pérez" />
      </Field>
      <Field label="Tu nombre" htmlFor="name" error={fe.name}>
        <Input id="name" name="name" defaultValue={state?.values?.name} autoComplete="name" required />
      </Field>
      <Field label="Correo electrónico" htmlFor="email" error={fe.email}>
        <Input id="email" name="email" defaultValue={state?.values?.email} type="email" autoComplete="email" required />
      </Field>
      <Field label="Contraseña" htmlFor="password" error={fe.password} hint="Mínimo 8 caracteres.">
        <Input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} />
      </Field>
      {state?.error && <Alert>{state.error}</Alert>}
      <SubmitButton className="mt-1 h-11 w-full" pendingText="Creando tu cuenta…">Crear cuenta</SubmitButton>
      <p className="text-center text-sm text-muted">
        ¿Ya tienes cuenta? <Link href="/ingresar" className="font-medium text-primary hover:underline">Ingresa</Link>
      </p>
    </form>
  );
}
