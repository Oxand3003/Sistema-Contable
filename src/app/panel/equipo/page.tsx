import { UserPlus, UsersRound } from "lucide-react";
import { requireContext, assertRole } from "@/core/auth/guards";
import { listCompanies } from "@/core/tenancy/companies";
import { Badge, Card, CardBody, CardHeader, PageHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AddMemberForm } from "@/components/layout/team-forms";
import { listMembers } from "@/modules/identity/service";
import { canAddUser } from "@/modules/billing/limits";
import { getPlan } from "@/modules/billing/plans";
import { setAssignmentsAction } from "../actions";

const ROLE = { owner: "Administrador", accountant: "Contador", assistant: "Asistente" } as const;

/** Equipo y permisos por empresa (RF26). Los topes de usuarios dependen del plan. */
export default async function TeamPage() {
  const ctx = await requireContext();
  assertRole(ctx, "owner");
  const [members, companies] = await Promise.all([listMembers(ctx), listCompanies(ctx)]);
  const plan = getPlan(ctx.planCode);
  const check = canAddUser(ctx.planCode, members.length);

  return (
    <>
      <PageHeader title="Equipo" description={`${members.length} de ${plan.maxUsers} usuario${plan.maxUsers > 1 ? "s" : ""} en tu plan ${plan.name}.`} />
      <div className="space-y-5">
        <Card>
          <CardHeader icon={<UsersRound />} title="Miembros" description="Asigna a cada asistente las empresas que puede ver." />
          <div className="divide-y divide-border">
            {members.map((m) => (
              <div key={m.membershipId} className="px-5 py-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span aria-hidden className="grid size-11 place-items-center rounded-full border border-primary/15 bg-primary/8 text-sm font-semibold text-primary">
                    {m.name.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase()}
                  </span>
                  <div className="mr-auto min-w-0 flex-1 basis-40 wrap-anywhere">
                    <p className="font-medium">{m.name}</p>
                    <p className="text-sm text-muted">{m.email}</p>
                  </div>
                  <Badge tone={m.role === "owner" ? "primary" : m.role === "accountant" ? "info" : "neutral"}>{ROLE[m.role]}</Badge>
                </div>
                {m.role === "assistant" && (
                  <form action={setAssignmentsAction} className="mt-3 rounded-lg bg-surface-2/60 p-3">
                    <input type="hidden" name="membershipId" value={m.membershipId} />
                    <p className="mb-2 text-xs font-medium text-muted">Empresas visibles</p>
                    {companies.length === 0 ? <p className="text-sm text-muted">Aún no hay empresas.</p> : (
                      <div className="grid gap-1.5 sm:grid-cols-2">
                        {companies.map((c) => (
                          <label key={c.id} className="flex items-center gap-2 text-sm">
                            <input type="checkbox" name="companyIds" value={c.id} defaultChecked={m.companyIds.includes(c.id)} className="accent-[var(--primary)]" />
                            {c.businessName}
                          </label>
                        ))}
                      </div>
                    )}
                    <Button size="sm" variant="secondary" className="mt-3">Guardar acceso</Button>
                  </form>
                )}
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <CardHeader icon={<UserPlus />} title="Agregar persona" />
          <CardBody><AddMemberForm disabledReason={check.ok ? undefined : check.reason} /></CardBody>
        </Card>
      </div>
    </>
  );
}
