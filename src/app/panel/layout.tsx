import { LogOut } from "lucide-react";
import { requireContext } from "@/core/auth/guards";
import { listCompanies } from "@/core/tenancy/companies";
import { Sidebar } from "@/components/layout/sidebar";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Badge } from "@/components/ui/card";
import { signOutAction } from "@/app/(auth)/actions";
import { getPlan } from "@/modules/billing/plans";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requireContext();
  const companies = await listCompanies(ctx);
  const plan = getPlan(ctx.planCode);
  const trialDays = ctx.subscriptionStatus === "trialing" && ctx.trialEndsAt
    ? Math.max(0, Math.ceil((ctx.trialEndsAt.getTime() - Date.now()) / 86_400_000))
    : null;
  const roleLabel = { owner: "Administrador", accountant: "Contador", assistant: "Asistente" }[ctx.role];

  return (
    <div className="min-h-dvh">
      <Sidebar
        companies={companies.map((c) => ({ id: c.id, businessName: c.businessName, ruc: c.ruc, taxRegime: c.taxRegime }))}
        canManage={ctx.role === "owner"}
      />
      <div className="lg:pl-[272px]">
        <header className="sticky top-0 z-20 flex h-[72px] items-center justify-end gap-3 border-b border-border bg-background/85 px-4 backdrop-blur sm:px-8">
          <div className="mr-auto pl-10 text-sm text-muted lg:pl-0">
            <span className="font-medium text-foreground">{ctx.accountName}</span>
            <span className="mx-2">·</span>
            <Badge tone="primary">Plan {plan.name}</Badge>
            {trialDays !== null && <Badge tone="accent" className="ml-2 hidden sm:inline-flex">Prueba: {trialDays} días</Badge>}
          </div>
          <ThemeToggle />
          <div className="hidden text-right sm:block">
            <p className="text-sm leading-tight font-medium">{ctx.userName}</p>
            <p className="text-xs leading-tight text-muted">{roleLabel}</p>
          </div>
          <span className="grid size-10 place-items-center rounded-full bg-primary-soft text-sm font-semibold text-primary-soft-foreground">
            {ctx.userName.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()}
          </span>
          <form action={signOutAction}>
            <button className="grid size-10 cursor-pointer place-items-center rounded-xl text-muted hover:bg-surface-2 hover:text-foreground" aria-label="Cerrar sesión" title="Cerrar sesión">
              <LogOut className="size-5" />
            </button>
          </form>
        </header>
        <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 lg:py-10">{children}</main>
      </div>
    </div>
  );
}
