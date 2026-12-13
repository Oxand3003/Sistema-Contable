import { companyPage } from "@/core/tenancy/page";
import { Card, PageHeader } from "@/components/ui/card";
import { EntryForm } from "@/components/accounting/entry-form";
import { listCostCenters, listLedgerAccounts } from "@/modules/accounting/service";

export default async function NewEntryPage(props: { params: Promise<{ companyId: string }> }) {
  const { company } = await companyPage(props.params);
  const [accounts, costCenters] = await Promise.all([listLedgerAccounts(company), listCostCenters(company)]);
  return (
    <>
      <PageHeader title="Asiento manual" description="Para operaciones que no vienen de un comprobante: aportes, préstamos, depreciación, ajustes…" />
      <Card className="p-4 sm:p-6">
        <EntryForm
          companyId={company.id}
          accounts={accounts.filter((a) => a.postable).map((a) => ({ code: a.code, name: a.name }))}
          costCenters={costCenters}
          today={new Date().toISOString().slice(0, 10)}
        />
      </Card>
    </>
  );
}
