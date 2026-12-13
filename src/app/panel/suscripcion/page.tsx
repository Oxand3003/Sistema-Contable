import { Check } from "lucide-react";
import { requireContext, assertRole } from "@/core/auth/guards";
import { Badge, Card, PageHeader } from "@/components/ui/card";
import { Alert } from "@/components/ui/form";
import { ChangePlanButton } from "@/components/layout/team-forms";
import { formatMoney } from "@/core/lib/money";
import { cn } from "@/core/lib/cn";
import { PLAN_LIST, getPlan } from "@/modules/billing/plans";
import { getUsage } from "@/modules/billing/service";

const STATUS = { trialing: "En prueba", active: "Activa", past_due: "Pago pendiente", canceled: "Cancelada" } as const;

export default async function SubscriptionPage() {
  const ctx = await requireContext();
  assertRole(ctx, "owner");
  const usage = await getUsage(ctx.accountId);
  const current = getPlan(ctx.planCode);

  return (
    <>
      <PageHeader
        title="Suscripción"
        description={<>Plan actual: <strong className="text-foreground">{current.name}</strong> · <Badge tone="accent">{STATUS[ctx.subscriptionStatus as keyof typeof STATUS]}</Badge> · {usage.companies} empresa(s), {usage.users} usuario(s)</>}
      />
      <div className="mb-6">
        <Alert tone="info">
          El cambio de plan se aplica al instante. Por ahora cobramos por transferencia o Yape; el pago con tarjeta todavía no está disponible.
        </Alert>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        {PLAN_LIST.map((p) => {
          const isCurrent = p.code === current.code;
          return (
            <Card key={p.code} className={cn("flex flex-col p-6", isCurrent && "border-primary ring-4 ring-primary/10")}>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{p.name}</h3>
                {isCurrent && <Badge tone="primary">Actual</Badge>}
              </div>
              <p className="tabular mt-3 text-3xl font-semibold">{formatMoney(p.priceCents)}<span className="text-sm font-normal text-muted"> / mes</span></p>
              <ul className="mt-5 flex-1 space-y-2 text-sm">
                {p.highlights.map((h) => <li key={h} className="flex gap-2"><Check className="mt-0.5 size-4 text-primary" />{h}</li>)}
              </ul>
              <div className="mt-6">
                {isCurrent ? <p className="text-center text-sm text-muted">Este es tu plan</p> : (
                  <ChangePlanButton planCode={p.code} label={p.priceCents > current.priceCents ? `Mejorar a ${p.name}` : `Cambiar a ${p.name}`} variant={p.priceCents > current.priceCents ? "primary" : "secondary"} />
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}
