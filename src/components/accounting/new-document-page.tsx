import { Card, PageHeader } from "@/components/ui/card";
import { DocumentForm } from "@/components/accounting/document-form";
import type { Company } from "@/core/tenancy/companies";
import { getPostingRules, listCostCenters, listLedgerAccounts } from "@/modules/accounting/service";

const PREFIXES = { sale: ["70", "75", "77"], purchase: ["60", "62", "63", "64", "65", "67", "33"] };

export async function NewDocumentPage({ company, kind }: { company: Company; kind: "sale" | "purchase" }) {
  const [accounts, rules, costCenters] = await Promise.all([listLedgerAccounts(company), getPostingRules(company), listCostCenters(company)]);
  const rule = rules.find((r) => r.kind === kind);
  const options = accounts
    .filter((a) => a.postable && PREFIXES[kind].some((p) => a.code.startsWith(p)))
    .map((a) => ({ code: a.code, name: a.name }));
  return (
    <>
      <PageHeader
        title={kind === "sale" ? "Registrar venta" : "Registrar compra"}
        description="Ingresa la base imponible. El IGV, el total y el asiento se calculan al guardar."
      />
      <Card className="p-6">
        <DocumentForm
          companyId={company.id}
          kind={kind}
          accounts={options}
          defaultAccount={rule?.baseAccountCode ?? ""}
          costCenters={costCenters}
          today={new Date().toISOString().slice(0, 10)}
        />
      </Card>
    </>
  );
}
