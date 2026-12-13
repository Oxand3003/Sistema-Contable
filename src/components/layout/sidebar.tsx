"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  BarChart3, BookOpen, Building2, ChevronsUpDown, CreditCard, FileText, LayoutDashboard, Library, ListTree,
  Menu, Receipt, Scale, Settings, ShoppingCart, Users, X, Landmark,
} from "lucide-react";
import { cn } from "@/core/lib/cn";
import { Logo } from "@/components/ui/logo";

type CompanyLite = { id: string; businessName: string; ruc: string; taxRegime: "RER" | "RMT" | "RG" };

export function Sidebar({ companies, canManage }: { companies: CompanyLite[]; canManage: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const companyId = pathname.match(/^\/panel\/e\/([^/]+)/)?.[1];
  const company = companies.find((c) => c.id === companyId);
  const base = companyId ? `/panel/e/${companyId}` : "";

  const companyNav = company
    ? [
        { section: "Empresa", items: [
          { href: base, label: "Resumen", icon: LayoutDashboard, exact: true },
          { href: `${base}/ventas`, label: "Ventas", icon: Receipt },
          { href: `${base}/compras`, label: "Compras", icon: ShoppingCart },
          { href: `${base}/impuestos`, label: "Impuestos", icon: Landmark },
        ]},
        // RF09: en el Régimen Especial solo se llevan Registro de Compras y de Ventas.
        { section: "Libros y reportes", items: [
          ...(company.taxRegime !== "RER"
            ? [
                { href: `${base}/asientos`, label: "Libro Diario", icon: BookOpen },
                { href: `${base}/libros/mayor`, label: "Libro Mayor", icon: Library },
              ]
            : []),
          { href: `${base}/reportes/balance`, label: "Balance de comprobación", icon: Scale },
          { href: `${base}/reportes/resultados`, label: "Estado de resultados", icon: BarChart3 },
          { href: `${base}/reportes/situacion`, label: "Situación financiera", icon: FileText },
        ]},
        { section: "Ajustes", items: [
          { href: `${base}/plan-contable`, label: "Plan contable", icon: ListTree },
          { href: `${base}/configuracion`, label: "Configuración", icon: Settings },
        ]},
      ]
    : [];

  const accountNav = [
    { href: "/panel", label: "Mis empresas", icon: Building2, exact: true },
    ...(canManage
      ? [
          { href: "/panel/equipo", label: "Equipo", icon: Users },
          { href: "/panel/suscripcion", label: "Suscripción", icon: CreditCard },
        ]
      : []),
  ];

  const isActive = (href: string, exact?: boolean) => (exact ? pathname === href : pathname === href || pathname.startsWith(href + "/"));

  const nav = (
    <div className="flex h-full flex-col">
      <div className="flex h-[72px] items-center justify-between px-5">
        <Link href="/panel" onClick={() => setOpen(false)}><Logo /></Link>
        <button className="lg:hidden" onClick={() => setOpen(false)} aria-label="Cerrar menú"><X className="size-5" /></button>
      </div>

      {companies.length > 0 && (
        <div className="px-3 pb-3">
          <label className="relative block">
            <span className="sr-only">Empresa</span>
            <select
              value={companyId ?? ""}
              onChange={(e) => { setOpen(false); router.push(e.target.value ? `/panel/e/${e.target.value}` : "/panel"); }}
              className="h-12 w-full cursor-pointer appearance-none truncate rounded-xl border border-border bg-surface py-1 pr-9 pl-3.5 text-[15px] font-medium shadow-sm outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">Todas las empresas</option>
              {companies.map((c) => <option key={c.id} value={c.id}>{c.businessName}</option>)}
            </select>
            <ChevronsUpDown className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted" />
          </label>
        </div>
      )}

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 pb-6">
        {companyNav.map((g) => (
          <NavGroup key={g.section} title={g.section}>
            {g.items.map((i) => <NavItem key={i.href} {...i} active={isActive(i.href, "exact" in i && i.exact)} onClick={() => setOpen(false)} />)}
          </NavGroup>
        ))}
        <NavGroup title="Cuenta">
          {accountNav.map((i) => <NavItem key={i.href} {...i} active={isActive(i.href, i.exact)} onClick={() => setOpen(false)} />)}
        </NavGroup>
      </nav>
    </div>
  );

  return (
    <>
      <button className="fixed top-4 left-3 z-40 grid size-10 place-items-center rounded-lg border border-border bg-surface lg:hidden" onClick={() => setOpen(true)} aria-label="Abrir menú">
        <Menu className="size-5" />
      </button>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[272px] border-r border-border bg-surface lg:block">{nav}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-surface shadow-xl">{nav}</aside>
        </div>
      )}
    </>
  );
}

function NavGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="px-3 pb-1.5 text-[11px] font-semibold tracking-wider text-muted/80 uppercase">{title}</p>
      <div className="space-y-0.5">{children}</div>
    </div>
  );
}

function NavItem({ href, label, icon: Icon, active, onClick }: { href: string; label: string; icon: React.ComponentType<{ className?: string }>; active: boolean; onClick?: () => void }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] transition",
        active ? "bg-primary-soft font-semibold text-primary-soft-foreground shadow-[inset_3px_0_0_var(--primary)]" : "text-muted hover:bg-surface-2 hover:text-foreground",
      )}
    >
      <Icon className="size-5 shrink-0" />
      {label}
    </Link>
  );
}
