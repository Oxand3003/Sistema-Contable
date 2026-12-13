import { companyPage } from "@/core/tenancy/page";
import { Badge, Card, CardBody, CardHeader, PageHeader } from "@/components/ui/card";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { Input } from "@/components/ui/form";
import { AccountForm } from "@/components/accounting/chart-forms";
import { cn } from "@/core/lib/cn";
import { listLedgerAccounts } from "@/modules/accounting/service";
import { ELEMENT_LABEL, elementOf } from "@/modules/accounting/domain/pcge";

/** Plan contable editable de cada empresa (RF06). */
export default async function ChartPage(props: { params: Promise<{ companyId: string }>; searchParams: Promise<Record<string, string>> }) {
  const { company, search, ctx } = await companyPage(props.params, props.searchParams);
  const q = typeof search.q === "string" ? search.q.toLowerCase() : "";
  const all = await listLedgerAccounts(company);
  const accounts = q ? all.filter((a) => a.code.startsWith(q) || a.name.toLowerCase().includes(q)) : all;
  return (
    <>
      <PageHeader title="Plan contable" description={`${all.length} cuentas basadas en el PCGE. Personalízalo para esta empresa.`} />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card className="overflow-hidden">
          <div className="border-b border-border p-4">
            <form><Input name="q" defaultValue={q} placeholder="Buscar por código o nombre…" /></form>
          </div>
          <Table>
            <THead><tr><TH>Código</TH><TH>Denominación</TH><TH>Elemento</TH><TH>Tipo</TH></tr></THead>
            <TBody>
              {accounts.map((a) => (
                <TR key={a.id}>
                  <TD className={cn("tabular", !a.postable && "font-semibold")} style={{ paddingLeft: `${1 + (a.code.length - 2) * 0.6}rem` }}>{a.code}</TD>
                  <TD className={cn(!a.postable && "font-semibold")}>{a.name}</TD>
                  <TD className="text-muted">{ELEMENT_LABEL[elementOf(a.code)]}</TD>
                  <TD>{a.postable ? <Badge tone="primary">Detalle</Badge> : <Badge>Agrupación</Badge>}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </Card>
        {ctx.role !== "assistant" && (
          <Card className="h-fit">
            <CardHeader title="Agregar o editar cuenta" />
            <CardBody><AccountForm companyId={company.id} /></CardBody>
          </Card>
        )}
      </div>
    </>
  );
}
