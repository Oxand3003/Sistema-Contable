import type { Metadata } from "next";
import { SignInForm } from "@/components/marketing/auth-forms";

export const metadata: Metadata = { title: "Ingresar" };

export default function SignInPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Ingresar</h1>
      <p className="mt-1 mb-8 text-sm text-muted">Usa el correo con el que creaste tu cuenta.</p>
      <SignInForm />
    </>
  );
}
