import { BriefcaseBusiness, LogOut } from "lucide-react";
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
    <div className="workspace min-h-dvh">
      <Sidebar
        companies={companies.map((c) => ({ id: c.id, businessName: c.businessName, ruc: c.ruc, taxRegime: c.taxRegime }))}
        canManage={ctx.role === "owner"}
      />
      <div className="lg:pl-[258px]">
        <header className="glass sticky top-0 z-20 flex h-16 items-center justify-end gap-1 border-b border-border/75 px-3 sm:gap-3 sm:px-6 xl:px-8">
          <div className="mr-auto flex min-w-0 items-center gap-2 pl-12 text-sm lg:pl-0">
            <BriefcaseBusiness className="mr-0.5 hidden size-[18px] shrink-0 text-muted md:block" />
            <div className="min-w-0 sm:contents">
              <p className="truncate font-semibold" title={ctx.accountName}>{ctx.accountName}</p>
              <Badge tone="primary" className="shrink-0 max-sm:bg-transparent max-sm:p-0">Plan {plan.name}</Badge>
            </div>
            {trialDays !== null && <Badge tone="accent" className="hidden shrink-0 sm:inline-flex">Prueba: {trialDays} días</Badge>}
          </div>
          <ThemeToggle />
          <div className="hidden min-w-0 max-w-48 border-l border-border pl-5 text-right sm:block">
            <p className="truncate text-sm leading-tight font-medium" title={ctx.userName}>{ctx.userName}</p>
            <p className="mt-0.5 text-xs leading-tight text-muted">{roleLabel}</p>
          </div>
          <span className="grid size-9 shrink-0 place-items-center rounded-full border border-primary/15 bg-primary-soft text-[13px] font-semibold text-primary-soft-foreground">
            {ctx.userName.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()}
          </span>
          <form action={signOutAction}>
            <button className="grid size-10 cursor-pointer place-items-center rounded-full text-muted hover:bg-danger-soft hover:text-danger" aria-label="Cerrar sesión" title="Cerrar sesión">
              <LogOut className="size-5" />
            </button>
          </form>
        </header>
        <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 xl:px-8 xl:py-8">{children}</main>
      </div>
    </div>
  );
}
