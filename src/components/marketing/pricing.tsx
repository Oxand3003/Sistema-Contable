import { Briefcase, Building2, Check, Crown } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { PLAN_LIST, type PlanCode } from "@/modules/billing/plans";
import { ButtonLink } from "@/components/ui/button";
import { formatMoney } from "@/core/lib/money";
import { cn } from "@/core/lib/cn";

const ICONS: Record<PlanCode, LucideIcon> = { esencial: Building2, estudio: Briefcase, vip: Crown };

/** Tarjetas de planes con botón de cotización en cada uno (RF39). */
export function Pricing() {
  return (
    <div className="grid items-stretch gap-6 md:grid-cols-3">
      {PLAN_LIST.map((plan) => {
        const Icon = ICONS[plan.code];
        const dark = plan.featured;
        return (
          <div
            key={plan.code}
            className={cn(
              "relative flex flex-col rounded-2xl border p-8 transition-transform duration-300 hover:-translate-y-1",
              dark ? "navy-band border-transparent shadow-2xl md:-my-4 md:py-12" : "border-border bg-surface shadow-card",
            )}
          >
            {dark && (
              <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-[oklch(0.82_0.09_80)] px-4 py-1 text-xs font-semibold whitespace-nowrap text-[oklch(0.25_0.05_70)]">
                Recomendado para estudios
              </span>
            )}
            <div className="flex items-center gap-3">
              <span className={cn("grid size-11 place-items-center rounded-xl", dark ? "bg-white/10 text-white" : "bg-primary-soft text-primary-soft-foreground")}>
                <Icon className="size-5" />
              </span>
              <h3 className={cn("text-xl font-semibold", dark && "text-white")}>{plan.name}</h3>
            </div>
            <p className={cn("mt-4 min-h-10 text-sm", dark ? "text-white/70" : "text-muted")}>{plan.tagline}</p>
            <p className="mt-5 flex items-baseline gap-1">
              <span className={cn("text-[2.75rem] font-semibold tracking-tight", dark && "text-white")}>{formatMoney(plan.priceCents).replace(".00", "")}</span>
              <span className={cn("text-sm", dark ? "text-white/70" : "text-muted")}>/ mes</span>
            </p>
            <ul className={cn("mt-7 flex-1 space-y-3 border-t pt-7 text-[15px]", dark ? "border-white/15 text-white/90" : "border-border")}>
              {plan.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2.5">
                  <span className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-full", dark ? "bg-white/15" : "bg-success-soft")}>
                    <Check className={cn("size-3.5", dark ? "text-white" : "text-success")} />
                  </span>
                  {h}
                </li>
              ))}
            </ul>
            <div className="mt-8 grid gap-2">
              <ButtonLink
                href={`/registro?plan=${plan.code}`}
                variant={dark ? "primary" : "secondary"}
                size="lg"
                className={dark ? "bg-white text-[oklch(0.25_0.06_260)] hover:bg-white/90" : undefined}
              >
                Probar gratis
              </ButtonLink>
              <ButtonLink href={`/cotizacion?plan=${plan.code}`} variant="ghost" className={dark ? "text-white/80 hover:bg-white/10 hover:text-white" : undefined}>
                Pedir cotización
              </ButtonLink>
            </div>
          </div>
        );
      })}
    </div>
  );
}
