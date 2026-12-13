import type { Metadata } from "next";
import { SignInForm } from "@/components/marketing/auth-forms";

export const metadata: Metadata = { title: "Ingresar" };

export default function SignInPage() {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-[-0.04em]">Ingresar</h1>
      <p className="mt-2 mb-7 text-sm text-muted">Usa el correo con el que creaste tu cuenta.</p>
      <SignInForm />
    </>
  );
}
