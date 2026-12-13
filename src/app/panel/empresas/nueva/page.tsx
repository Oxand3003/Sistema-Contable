import { requireContext, assertRole } from "@/core/auth/guards";
import { Alert } from "@/components/ui/form";
import { Card, PageHeader } from "@/components/ui/card";
import { CompanyForm } from "@/components/layout/company-form";
import { listPortfolios } from "@/modules/companies/service";
import { hasFeature } from "@/modules/billing/limits";

export default async function NewCompanyPage({ searchParams }: { searchParams: Promise<{ bienvenida?: string }> }) {
  const ctx = await requireContext();
  assertRole(ctx, "owner", "accountant");
  const { bienvenida } = await searchParams;
  return (
    <div className="max-w-2xl">
      <PageHeader title="Nueva empresa" description="Al guardarla se crea su plan contable (PCGE) y las cuentas que usan los asientos automáticos. Puedes cambiarlos después." />
      {bienvenida && <div className="mb-5"><Alert tone="success">Cuenta creada. Ahora registra tu primera empresa.</Alert></div>}
      <Card className="p-6">
        <CompanyForm portfolios={await listPortfolios(ctx)} showFirmFields={hasFeature(ctx.planCode, "firm_panel")} />
      </Card>
    </div>
  );
}
