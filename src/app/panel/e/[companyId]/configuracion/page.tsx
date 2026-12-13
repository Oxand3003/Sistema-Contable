import { companyPage } from "@/core/tenancy/page";
import { Badge, Card, CardBody, CardHeader, PageHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { CompanySettingsForm, RuleForm } from "@/components/accounting/chart-forms";
import { centsToDecimal } from "@/core/lib/money";
import { getPostingRules, listCostCenters } from "@/modules/accounting/service";
import { listPortfolios } from "@/modules/companies/service";
import { hasFeature } from "@/modules/billing/limits";
import { createCostCenterAction } from "../actions";

const KIND = { cost_center: "Centro de costo", project: "Proyecto", business_unit: "Unidad de negocio" } as const;

export default async function SettingsPage(props: { params: Promise<{ companyId: string }> }) {
  const { company, ctx } = await companyPage(props.params);
  const [rules, costCenters, portfolios] = await Promise.all([getPostingRules(company), listCostCenters(company), listPortfolios(ctx)]);
  const sale = rules.find((r) => r.kind === "sale");
  const purchase = rules.find((r) => r.kind === "purchase");
  return (
    <>
      <PageHeader title="Configuración" description="Datos de la empresa, reglas de asientos automáticos y centros de costo." />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title="Datos de la empresa" description={`RUC ${company.ruc}`} />
          <CardBody>
            <CompanySettingsForm
              companyId={company.id}
              company={{ businessName: company.businessName, taxRegime: company.taxRegime, portfolioId: company.portfolioId, monthlyFee: centsToDecimal(company.monthlyFeeCents) }}
              portfolios={portfolios}
              showFirmFields={hasFeature(ctx.planCode, "firm_panel")}
            />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Reglas de asientos automáticos" description="Qué cuentas usa cada comprobante al registrarse." />
          <CardBody className="space-y-6">
            {sale && <div><p className="mb-3 text-sm font-semibold">Ventas</p><RuleForm companyId={company.id} rule={sale} /></div>}
            {purchase && <div className="border-t border-border pt-5"><p className="mb-3 text-sm font-semibold">Compras</p><RuleForm companyId={company.id} rule={purchase} /></div>}
          </CardBody>
        </Card>
        <Card className="xl:col-span-2">
          <CardHeader title="Centros de costo, proyectos y unidades de negocio" description="Asígnalos a las líneas de los asientos para analizar resultados por cada uno." />
          <CardBody>
            <form action={createCostCenterAction.bind(null, company.id)} className="mb-5 grid gap-3 sm:grid-cols-[120px_1fr_200px_auto]">
              <Input name="code" placeholder="Código" required />
              <Input name="name" placeholder="Nombre" required />
              <Select name="kind" defaultValue="cost_center">{Object.entries(KIND).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>
              <Button variant="secondary">Agregar</Button>
            </form>
            {costCenters.length === 0 ? <p className="text-sm text-muted">Aún no hay centros de costo.</p> : (
              <div className="flex flex-wrap gap-2">
                {costCenters.map((c) => (
                  <span key={c.id} className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-sm">
                    <span className="tabular font-medium">{c.code}</span> {c.name} <Badge>{KIND[c.kind as keyof typeof KIND] ?? c.kind}</Badge>
                  </span>
                ))}
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </>
  );
}
