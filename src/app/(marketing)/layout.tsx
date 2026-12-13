import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { ButtonLink } from "@/components/ui/button";
import { APP_NAME, whatsappLink } from "@/core/config/app";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 px-3 pt-3 sm:px-6 sm:pt-4">
        <div className="glass mx-auto flex h-15 max-w-[1220px] items-center justify-between rounded-[20px] border border-white/60 px-3 sm:h-17 sm:px-5 dark:border-white/15">
          <Link href="/" aria-label={APP_NAME}><Logo className="max-sm:gap-1.5 max-sm:[&>span:last-child]:text-lg max-[370px]:[&>span:last-child]:hidden" /></Link>
          <nav className="hidden items-center gap-7 text-sm font-medium text-muted lg:flex">
            <Link href="/#como-funciona" className="hover:text-foreground">Cómo funciona</Link>
            <Link href="/#funciones" className="hover:text-foreground">Qué incluye</Link>
            <Link href="/#planes" className="hover:text-foreground">Precios</Link>
            <Link href="/#preguntas" className="hover:text-foreground">Preguntas</Link>
          </nav>
          <div className="flex items-center gap-1 sm:gap-2">
            <ThemeToggle />
            <ButtonLink href="/ingresar" variant="ghost" className="px-1.5 text-foreground max-sm:text-[13px] sm:px-4">Ingresar</ButtonLink>
            <ButtonLink href="/registro" className="whitespace-nowrap max-sm:px-2.5 max-sm:text-[13px]">Probar gratis</ButtonLink>
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="navy-band">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 text-sm sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo className="text-white" />
            <p className="mt-4 max-w-xs leading-relaxed text-white/65">Sistema contable en línea para empresas y estudios contables del Perú.</p>
          </div>
          <FooterCol title="Producto" links={[["Cómo funciona", "/#como-funciona"], ["Qué incluye", "/#funciones"], ["Precios", "/#planes"], ["Preguntas", "/#preguntas"]]} />
          <FooterCol title="Cuenta" links={[["Probar gratis", "/registro"], ["Ingresar", "/ingresar"], ["Pedir cotización", "/cotizacion"]]} />
          <div>
            <p className="font-semibold text-white">Contacto</p>
            <a href={whatsappLink()} target="_blank" rel="noopener" className="mt-4 inline-flex items-center gap-2 text-white/70 hover:text-white">
              <MessageCircle className="size-4" /> WhatsApp
            </a>
          </div>
        </div>
        <div className="border-t border-white/10">
          <p className="mx-auto max-w-6xl px-5 py-6 text-xs text-white/50">© {new Date().getFullYear()} {APP_NAME}. Hecho en Perú.</p>
        </div>
      </footer>
      {/* Contacto por WhatsApp (RF42) */}
      <a
        href={whatsappLink()}
        target="_blank"
        rel="noopener"
        aria-label="Escríbenos por WhatsApp"
        className="fixed right-3 bottom-3 z-40 grid size-11 place-items-center rounded-full border border-white/35 bg-[var(--ink)] text-white shadow-[inset_0_1px_1px_#ffffff55,0_4px_16px_#00393538] transition hover:scale-105 sm:right-6 sm:bottom-6 sm:size-13"
      >
        <MessageCircle className="size-6" />
      </a>
    </div>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <p className="font-semibold text-white">{title}</p>
      <ul className="mt-4 space-y-2.5">
        {links.map(([label, href]) => (
          <li key={href}><Link href={href} className="text-white/70 hover:text-white">{label}</Link></li>
        ))}
      </ul>
    </div>
  );
}
