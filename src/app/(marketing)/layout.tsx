import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { ButtonLink } from "@/components/ui/button";
import { APP_NAME, whatsappLink } from "@/core/config/app";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5">
          <Link href="/"><Logo /></Link>
          <nav className="hidden items-center gap-8 text-[15px] text-muted md:flex">
            <Link href="/#como-funciona" className="hover:text-foreground">Cómo funciona</Link>
            <Link href="/#funciones" className="hover:text-foreground">Qué incluye</Link>
            <Link href="/#planes" className="hover:text-foreground">Precios</Link>
            <Link href="/#preguntas" className="hover:text-foreground">Preguntas</Link>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <ButtonLink href="/ingresar" variant="ghost" className="hidden sm:inline-flex">Ingresar</ButtonLink>
            <ButtonLink href="/registro">Probar gratis</ButtonLink>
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
        className="fixed right-5 bottom-5 z-40 grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105"
      >
        <MessageCircle className="size-7" />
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
