import type { Metadata } from "next";
import { SignUpForm } from "@/components/marketing/auth-forms";
import { TRIAL_DAYS } from "@/modules/billing/plans";

export const metadata: Metadata = { title: "Crear cuenta" };

export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const { plan } = await searchParams;
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-[-0.04em]">Crea tu cuenta</h1>
      <p className="mt-2 mb-7 text-sm text-muted">{TRIAL_DAYS} días gratis. No pedimos tarjeta.</p>
      <SignUpForm plan={plan} />
    </>
  );
}
