import type { Metadata } from "next";
import { Card } from "@/components/ui/card";
import { QuoteForm } from "@/components/marketing/quote-form";

export const metadata: Metadata = { title: "Cotización" };

export default async function QuotePage({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const { plan } = await searchParams;
  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Cotización</h1>
      <p className="mt-2 text-muted">Déjanos tus datos y te mandamos un precio según cuántas empresas llevas.</p>
      <Card className="mt-8 p-6 sm:p-8"><QuoteForm plan={plan} /></Card>
    </div>
  );
}
