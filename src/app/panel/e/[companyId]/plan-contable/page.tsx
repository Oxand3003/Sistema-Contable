import { ChevronRight, Folder, FolderTree, ListPlus, Search } from "lucide-react";
import { companyPage } from "@/core/tenancy/page";
import { Badge, Card, CardBody, PageHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
  const groups = Map.groupBy(accounts, (a) => elementOf(a.code));
  return (
    <>
      <PageHeader title="Plan contable" description={`${all.length} cuentas basadas en el PCGE. Personalízalo para esta empresa.`} />
      <div className="space-y-5">
        {ctx.role !== "assistant" && (
          <Card>
            <details>
              <summary className="flex items-center gap-3 rounded-2xl px-4 py-4 text-[15px] font-semibold hover:bg-primary/5 sm:px-5">
                <ListPlus className="size-5 text-primary" /> Agregar o editar cuenta
                <ChevronRight className="disclosure-arrow ml-auto size-4 text-muted" />
              </summary>
              <CardBody className="border-t border-border"><AccountForm companyId={company.id} /></CardBody>
            </details>
          </Card>
        )}
        <Card className="overflow-hidden">
          <form className="panel-heading flex items-center gap-2 border-b border-border p-4 sm:p-5">
            <div className="relative min-w-0 flex-1">
              <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 hidden size-[18px] -translate-y-1/2 text-muted min-[390px]:block" />
              <Input className="min-[390px]:pl-10" name="q" defaultValue={q} placeholder="Código o nombre" aria-label="Buscar por código o nombre" />
            </div>
            <Button variant="secondary" className="px-3 sm:px-4">Buscar</Button>
          </form>
          {!accounts.length && <p className="p-6 text-center text-sm text-muted">Sin cuentas para esta búsqueda.</p>}
          {Array.from(groups, ([element, items], index) => (
            <details key={element} open={!!q || index === 0} className="border-b border-border last:border-0">
              <summary className="flex items-center gap-3 bg-primary/5 px-4 py-3.5 font-semibold hover:bg-primary/10 sm:px-5">
                <ChevronRight className="disclosure-arrow size-4 text-primary" />
                <FolderTree className="hidden size-[18px] text-primary sm:block" />
                {ELEMENT_LABEL[element]}
                <span className="tabular ml-auto rounded-full bg-foreground/6 px-2.5 py-1 text-xs font-medium whitespace-nowrap text-muted">
                  {items.length} {items.length === 1 ? "cuenta" : "cuentas"}
                </span>
              </summary>
              <ul className="divide-y divide-border/60">
                {items.map((a) => (
                  <li key={a.id} className={cn("flex items-center gap-2 px-4 py-3 text-sm hover:bg-primary/5 sm:gap-4 sm:px-6", !a.postable && "bg-surface/40 font-semibold")}>
                    {a.postable ? (
                      <span aria-hidden className="hidden h-4 w-9 -translate-y-1 border-b border-l border-border sm:ml-2 sm:block" />
                    ) : <Folder aria-hidden className="hidden size-4 shrink-0 text-primary sm:block" />}
                    <span className="tabular min-w-12 rounded-md border border-primary/10 bg-primary/6 px-1.5 py-1 text-center text-[13px] font-semibold text-primary">{a.code}</span>
                    <span className="min-w-0 wrap-anywhere">{a.name}</span>
                    {a.postable ? <span className="ml-auto text-xs text-muted">Detalle</span> : <Badge className="ml-auto">Agrupación</Badge>}
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </Card>
      </div>
    </>
  );
}
