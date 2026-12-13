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
    <div className="relative isolate flex h-full flex-col">
      {!company && <div aria-hidden className="andes sidebar-scenery pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[min(46%,calc(100%-330px))]" />}
      <div className="flex h-[68px] shrink-0 items-center justify-between px-5">
        <Link href="/panel" onClick={() => setOpen(false)}><Logo /></Link>
        <button className="grid size-10 place-items-center lg:hidden" onClick={() => setOpen(false)} aria-label="Cerrar menú"><X className="size-5" /></button>
      </div>

      {companies.length > 0 && (
        <div className="px-3 pb-5">
          <label className="relative flex items-center gap-2.5 rounded-xl border border-white/20 bg-white/8 px-3 py-3 text-[13px] shadow-[inset_0_1px_0_#ffffff12] transition-colors focus-within:ring-2 focus-within:ring-ring hover:bg-white/13">
            <Building2 aria-hidden className="size-[19px] shrink-0 text-[#9fe5d7]" />
            <span aria-hidden className="min-w-0 grow">
              <span className="line-clamp-2 leading-snug font-medium text-white">{company?.businessName ?? "Todas las empresas"}</span>
              {company && <span className="tabular mt-1 block text-xs text-[#b1cace]">RUC {company.ruc}</span>}
            </span>
            <span className="sr-only">Empresa</span>
            <select
              value={companyId ?? ""}
              onChange={(e) => { setOpen(false); router.push(e.target.value ? `/panel/e/${e.target.value}` : "/panel"); }}
              className="absolute inset-0 size-full cursor-pointer opacity-0"
            >
              <option value="">Todas las empresas</option>
              {companies.map((c) => <option key={c.id} value={c.id}>{c.businessName}</option>)}
            </select>
            <ChevronsUpDown className="pointer-events-none size-4 shrink-0 text-[#c0dada]" />
          </label>
        </div>
      )}

      <nav className="flex-1 space-y-5 overflow-y-auto [@media(max-height:860px)]:space-y-3 px-3 pb-5 [scrollbar-width:thin]">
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
      <button className="glass fixed top-3 left-3 z-40 grid size-10 place-items-center rounded-xl border border-border lg:hidden" onClick={() => setOpen(true)} aria-label="Abrir menú">
        <Menu className="size-5" />
      </button>
      <aside className="sidebar fixed inset-y-0 left-0 z-30 hidden w-[258px] border-r border-white/10 lg:block">{nav}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-xs" onClick={() => setOpen(false)} />
          <aside className="sidebar absolute inset-y-0 left-0 w-72 max-w-[92vw] shadow-xl">{nav}</aside>
        </div>
      )}
    </>
  );
}

function NavGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="px-3 pb-1.5 text-[11px] font-semibold tracking-[0.105em] text-[#97b9be] uppercase">{title}</p>
      <div className="space-y-0.5">{children}</div>
    </div>
  );
}

function NavItem({ href, label, icon: Icon, active, onClick }: { href: string; label: string; icon: React.ComponentType<{ className?: string }>; active: boolean; onClick?: () => void }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-sm transition-colors [@media(max-height:860px)_and_(min-width:1024px)]:py-1.5",
        active ? "nav-current font-semibold text-white" : "text-[#d2e3e6] hover:bg-white/10 hover:text-white",
      )}
    >
      <Icon className="size-[18px] shrink-0" />
      {label}
    </Link>
  );
}
