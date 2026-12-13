import Link from "next/link";
import { Building2, ChevronRight, FolderOpen, Plus, Wallet } from "lucide-react";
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

      <div className="glass firm-summary mb-6 grid divide-y divide-border rounded-2xl border border-border md:grid-cols-3 md:divide-x md:divide-y-0">
        <Stat icon={<Building2 />} label="Empresas" value={`${all.length}${plan.maxCompanies ? ` / ${plan.maxCompanies}` : ""}`} hint={plan.maxCompanies ? `Tu plan ${plan.name} admite ${plan.maxCompanies}` : "Empresas ilimitadas"} />
        <Stat icon={<Wallet />} tone="success" label="Ingreso mensual del estudio" value={formatMoney(totalFees)} hint="Suma de los honorarios mensuales" />
        <Stat icon={<FolderOpen />} tone="accent" label="Carteras" value={portfolios.length} hint="Grupos de clientes, por ejemplo por responsable" />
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
              <form action={createPortfolioAction} className="flex max-w-full items-center gap-2">
                <Input name="name" aria-label="Nueva cartera" placeholder="Nueva cartera" className="h-9 w-44 text-sm" required />
                <Button size="sm" variant="secondary"><Plus className="size-4"/> Crear</Button>
              </form>
            )}
          />
          {firmPanel && portfolios.length > 0 && (
            <div className="flex flex-wrap gap-x-5 border-b border-border px-4 sm:px-5">
              <FilterChip href="/panel" active={!cartera}>Todas</FilterChip>
              {portfolios.map((p) => <FilterChip key={p.id} href={`/panel?cartera=${p.id}`} active={cartera === p.id}>{p.name}</FilterChip>)}
            </div>
          )}
          <Table className="clients-table">
            <THead>
              <tr><TH className="w-16">Dígito</TH><TH>Razón social</TH><TH>RUC</TH><TH>Régimen</TH><TH>Cartera</TH><TH numeric>Honorario</TH><TH className="w-9 px-0" aria-label="Ver empresa" /></tr>
            </THead>
            <TBody>
              {companies.map((c) => (
                <TR key={c.id} className="group relative">
                  <TD><span className="tabular mx-auto grid size-8 place-items-center rounded-lg border border-border bg-surface font-semibold text-foreground shadow-xs">{rucLastDigit(c.ruc)}</span></TD>
                  <TD className="min-w-56"><Link href={`/panel/e/${c.id}`} className="font-semibold text-primary after:absolute after:inset-0 group-hover:underline group-hover:underline-offset-4">{c.businessName}</Link></TD>
                  <TD className="tabular relative text-muted"><span className="md:sr-only">RUC </span>{c.ruc}</TD>
                  <TD><Badge tone={c.taxRegime === "RG" ? "info" : c.taxRegime === "RMT" ? "primary" : "accent"}>{REGIMES[c.taxRegime].short}</Badge></TD>
                  <TD className="text-muted"><FolderOpen aria-hidden className="mr-1.5 inline size-4" />{portfolios.find((p) => p.id === c.portfolioId)?.name ?? "—"}</TD>
                  <TD numeric className="relative"><Amount value={c.monthlyFeeCents} kind="signed" symbol className="font-semibold" /></TD>
                  <TD className="px-0"><ChevronRight aria-hidden className="size-4 text-muted group-hover:text-primary" /></TD>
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
    <Link href={href} aria-current={active ? "page" : undefined} className={cn("border-b-2 px-1 py-3 text-sm font-medium transition-colors", active ? "border-primary font-semibold text-primary" : "border-transparent text-muted hover:border-muted hover:text-foreground")}>
      {children}
    </Link>
  );
}
