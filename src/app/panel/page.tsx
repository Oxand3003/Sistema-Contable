import Link from "next/link";
import { Building2, Plus } from "lucide-react";
import { requireContext, canManageCompanies } from "@/core/auth/guards";
import { listCompanies } from "@/core/tenancy/companies";
import { Badge, Card, CardHeader, EmptyState, PageHeader, Stat } from "@/components/ui/card";
import { ButtonLink, Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { formatMoney } from "@/core/lib/money";
import { Amount } from "@/components/ui/amount";
import { cn } from "@/core/lib/cn";
import { listPortfolios } from "@/modules/companies/service";
import { rucLastDigit, sortByRucDigit } from "@/modules/companies/domain/ruc";
import { REGIMES } from "@/modules/companies/domain/regimes";
import { getPlan } from "@/modules/billing/plans";
import { hasFeature } from "@/modules/billing/limits";
import { createPortfolioAction } from "./actions";

/** Panel de empresas / panel para estudios contables (RF28, RF29, RF30). */
export default async function CompaniesPage({ searchParams }: { searchParams: Promise<{ cartera?: string }> }) {
  const ctx = await requireContext();
  const { cartera } = await searchParams;
  const [all, portfolios] = await Promise.all([listCompanies(ctx), listPortfolios(ctx)]);
  const plan = getPlan(ctx.planCode);
  const firmPanel = hasFeature(ctx.planCode, "firm_panel");
  const companies = sortByRucDigit(cartera ? all.filter((c) => c.portfolioId === cartera) : all);
  const totalFees = all.reduce((a, c) => a + c.monthlyFeeCents, 0);
  const canAdd = canManageCompanies(ctx);

  return (
    <>
      <PageHeader
        title="Mis empresas"
        description="Ordenadas por el último dígito del RUC, que fija su fecha de vencimiento ante SUNAT."
        actions={canAdd && <ButtonLink href="/panel/empresas/nueva"><Plus className="size-4" /> Nueva empresa</ButtonLink>}
      />

      <div className="mb-8 grid gap-5 md:grid-cols-3">
        <Stat label="Empresas" value={`${all.length}${plan.maxCompanies ? ` / ${plan.maxCompanies}` : ""}`} hint={plan.maxCompanies ? `Tu plan ${plan.name} admite ${plan.maxCompanies}` : "Empresas ilimitadas"} />
        <Stat label="Ingreso mensual del estudio" value={formatMoney(totalFees)} hint="Suma de los honorarios mensuales" />
        <Stat label="Carteras" value={portfolios.length} hint="Grupos de clientes, por ejemplo por responsable" />
      </div>

      {all.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Building2 className="size-6" />}
            title="Registra tu primera empresa"
            description="Necesitas el RUC y el régimen tributario."
            action={canAdd && <ButtonLink href="/panel/empresas/nueva"><Plus className="size-4" /> Nueva empresa</ButtonLink>}
          />
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <CardHeader
            title="Clientes"
            description={firmPanel ? "Filtra por cartera para ver solo un grupo." : undefined}
            action={firmPanel && canAdd && (
              <form action={createPortfolioAction} className="flex gap-2">
                <Input name="name" placeholder="Nueva cartera" className="h-10 w-44 text-sm" required />
                <Button size="sm" variant="secondary">Crear</Button>
              </form>
            )}
          />
          {firmPanel && portfolios.length > 0 && (
            <div className="flex flex-wrap gap-2 border-b border-border px-6 py-4">
              <FilterChip href="/panel" active={!cartera}>Todas</FilterChip>
              {portfolios.map((p) => <FilterChip key={p.id} href={`/panel?cartera=${p.id}`} active={cartera === p.id}>{p.name}</FilterChip>)}
            </div>
          )}
          <Table>
            <THead>
              <tr><TH className="w-16">Dígito</TH><TH>Razón social</TH><TH>RUC</TH><TH>Régimen</TH><TH>Cartera</TH><TH numeric>Honorario</TH></tr>
            </THead>
            <TBody>
              {companies.map((c) => (
                <TR key={c.id}>
                  <TD><span className="grid size-10 place-items-center rounded-xl bg-primary-soft text-base font-semibold text-primary-soft-foreground">{rucLastDigit(c.ruc)}</span></TD>
                  <TD className="min-w-56"><Link href={`/panel/e/${c.id}`} className="text-[15px] font-semibold hover:text-primary">{c.businessName}</Link></TD>
                  <TD className="tabular text-muted">{c.ruc}</TD>
                  <TD><Badge tone={c.taxRegime === "RG" ? "info" : c.taxRegime === "RMT" ? "primary" : "accent"}>{REGIMES[c.taxRegime].short}</Badge></TD>
                  <TD className="text-muted">{portfolios.find((p) => p.id === c.portfolioId)?.name ?? "—"}</TD>
                  <TD numeric><Amount value={c.monthlyFeeCents} kind="signed" symbol /></TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </Card>
      )}
    </>
  );
}

function FilterChip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link href={href} className={cn("rounded-full border px-4 py-1.5 text-sm font-medium transition", active ? "border-primary bg-primary-soft text-primary-soft-foreground" : "border-border text-muted hover:text-foreground")}>
      {children}
    </Link>
  );
}
