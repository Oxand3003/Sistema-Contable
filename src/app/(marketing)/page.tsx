import {
  ArrowRight, BookOpen, Briefcase, CalendarClock, Check, ChevronDown, FileSpreadsheet,
  FolderKanban, Landmark, Lock, MessageCircle, MonitorSmartphone, Receipt, Scale, ShoppingCart, Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { Pricing } from "@/components/marketing/pricing";
import { PlanComparison } from "@/components/marketing/plan-comparison";
import { GridDots, LedgerArt, ReceiptArt, ReportArt } from "@/components/marketing/illustrations";
import { TRIAL_DAYS } from "@/modules/billing/plans";
import { whatsappLink } from "@/core/config/app";

const FACTS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: BookOpen, title: "Plan contable PCGE", text: "Cuentas de 2 a 5 dígitos, editables por empresa" },
  { icon: Receipt, title: "IGV al 18%", text: "Débito, crédito, percepciones y retenciones" },
  { icon: Landmark, title: "RER, MYPE y General", text: "Pago a cuenta de renta según tu régimen" },
  { icon: FileSpreadsheet, title: "Todo a Excel", text: "Registros, libros y estados financieros" },
];

const STEPS = [
  { n: 1, art: ReceiptArt, title: "Registras la factura", text: "Tipo, serie, número, RUC del cliente o proveedor y el monto. El IGV se calcula solo." },
  { n: 2, art: LedgerArt, title: "Se genera el asiento", text: "El sistema arma el asiento con las cuentas que configuraste y revisa que el Debe cuadre con el Haber." },
  { n: 3, art: ReportArt, title: "Libros y reportes listos", text: "Diario, Mayor, balance, resultados y situación financiera se actualizan y los bajas en Excel." },
];

export default function Home() {
  return (
    <>
      <section className="hero relative isolate -mt-18 overflow-hidden sm:-mt-21">
        <div aria-hidden className="andes absolute inset-0 -z-20" />
        <div className="mx-auto grid max-w-[1220px] items-center gap-12 px-5 pt-32 pb-20 sm:px-8 sm:pt-40 sm:pb-28 lg:grid-cols-[1.03fr_1fr] lg:gap-[9%] lg:pt-42 lg:pb-36">
          <div className="min-w-0">
            <p className="flex items-center gap-2.5 text-[13px] leading-snug font-medium text-balance text-primary-soft-foreground sm:text-sm">
              <span aria-hidden className="h-3.5 w-[21px] shrink-0 rounded-[3px] border-x-7 border-[#d9474e] bg-white shadow-xs" />
              Contabilidad en línea para empresas y estudios del Perú
            </p>
            <h1 className="mt-5 text-[clamp(2.4rem,11vw,2.75rem)] sm:text-[clamp(3rem,5.1vw,4.3rem)] leading-[1.02] font-semibold tracking-[-0.06em] text-balance">
              Registras el comprobante.{" "}
              <span className="mt-1 block font-serif text-[1.02em] font-normal tracking-[-0.045em] text-primary italic">El asiento y los libros salen solos.</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-pretty text-foreground/85 sm:text-[17px]">
              Lleva compras, ventas, Libro Diario, Mayor, estados financieros e IGV del mes en un solo lugar.
              Si eres contador, maneja a todos tus clientes desde la misma cuenta.
            </p>
            <div className="mt-8 flex flex-wrap gap-3 max-[390px]:[&>a]:w-full">
              <ButtonLink href="/registro" size="lg" className="rounded-xl max-sm:px-4">
                Probar {TRIAL_DAYS} días gratis <ArrowRight className="size-[18px]" />
              </ButtonLink>
              <ButtonLink href="/#planes" size="lg" variant="secondary" className="rounded-xl max-sm:px-4">
                Ver precios
              </ButtonLink>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-[13px] font-medium text-foreground/85">
              {["Sin tarjeta para la prueba", "Nada que instalar", "Soporte por WhatsApp"].map((t) => (
                <li key={t} className="flex items-center gap-1.5"><Check className="size-4 text-primary" />{t}</li>
              ))}
            </ul>
          </div>
          <HeroPreview />
        </div>
      </section>

      <section className="relative z-10 mx-auto -mt-9 max-w-[1220px] px-4 sm:-mt-14 sm:px-6">
        <div className="grid gap-y-5 rounded-2xl border border-border bg-surface px-5 py-6 shadow-card sm:grid-cols-2 sm:px-0 lg:grid-cols-4 lg:divide-x lg:divide-border">
          {FACTS.map((f) => (
            <div key={f.title} className="flex gap-3 sm:px-5">
              <f.icon className="mt-0.5 size-[21px] shrink-0 text-primary" />
              <div>
                <p className="text-[15px] font-semibold tracking-tight">{f.title}</p>
                <p className="mt-1 text-sm leading-snug text-muted">{f.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="como-funciona" className="scroll-mt-2">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:py-24">
          <SectionTitle kicker="Cómo funciona" title="Del comprobante al balance en tres pasos" />
          <div className="relative mt-12 grid gap-6 lg:grid-cols-3">
            <svg className="pointer-events-none absolute top-24 left-[16%] hidden h-2 w-[68%] md:block" preserveAspectRatio="none" viewBox="0 0 100 2" aria-hidden>
              <line x1="0" x2="100" y1="1" y2="1" className="animate-dash stroke-primary/40" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            </svg>
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 120} className="relative">
                <div className="rounded-2xl border border-border bg-surface p-6 shadow-card">
                  <div className="rounded-xl bg-surface-2 p-4"><s.art className="mx-auto h-40 w-full" /></div>
                  <div className="mt-6 flex items-center gap-3">
                    <span className="grid size-8 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">{s.n}</span>
                    <h3 className="text-lg font-semibold">{s.title}</h3>
                  </div>
                  <p className="mt-3 text-[15px] leading-relaxed text-muted">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="funciones" className="scroll-mt-2 border-y border-border bg-surface-2/60">
        <div className="mx-auto max-w-6xl space-y-24 px-5 py-16 sm:py-24">
          <SectionTitle kicker="Qué incluye" title="Lo que ya puedes usar hoy">
            SIRE, PLE, validación de comprobantes con SUNAT, planillas y la app móvil llegan en las siguientes versiones.
          </SectionTitle>

          <Feature
            icon={ShoppingCart}
            title="Compras y ventas"
            text="Registra facturas, boletas y notas de crédito. Si el comprobante ya existe, el sistema te avisa antes de duplicarlo."
            items={["Cálculo de base imponible e IGV", "Operaciones gravadas, exoneradas e inafectas", "Reglas de cuentas por tipo de operación", "Registro de Compras y de Ventas en Excel"]}
            visual={<SalesMock />}
          />
          <Feature
            reverse
            icon={Scale}
            title="Libros y estados financieros"
            text="Los libros se arman con los asientos del periodo. Puedes ver el mes o el acumulado del año."
            items={["Libro Diario y Libro Mayor", "Balance de comprobación", "Estado de resultados por función", "Estado de situación financiera"]}
            visual={<BalanceMock />}
          />
          <Feature
            icon={Landmark}
            title="IGV y renta del mes"
            text="Tienes el monto a pagar antes de llenar el PDT 621, con el detalle de cada concepto."
            items={["Saldo a favor del mes anterior", "Percepciones y retenciones", "Tasa de renta según régimen", "Libros obligatorios según tus ingresos"]}
            visual={<TaxMock />}
          />
          <Feature
            reverse
            icon={Briefcase}
            title="Para estudios contables"
            text="Todos tus clientes en una sola cuenta, ordenados por el último dígito del RUC, que es el que define el vencimiento."
            items={["Carteras por responsable", "Honorario mensual por cliente", "Asistentes que solo ven sus empresas", "Cambio de empresa en un clic"]}
            visual={<FirmMock />}
          />
        </div>
      </section>

      <section id="planes" className="scroll-mt-2">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:py-24">
          <SectionTitle kicker="Precios" title="Un plan para cada tamaño" center>
            Pago mensual en soles, con IGV incluido. Los primeros {TRIAL_DAYS} días son gratis.
          </SectionTitle>
          <Reveal className="mt-14"><Pricing /></Reveal>
          <Reveal className="mt-20">
            <h3 className="mb-6 text-center text-2xl font-semibold tracking-tight">Compara los planes</h3>
            <PlanComparison />
          </Reveal>
        </div>
      </section>

      <section className="border-y border-border bg-surface-2/60">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:py-24">
          <SectionTitle kicker="Antes de empezar" title="Cómo trabajamos" center />
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: MonitorSmartphone, title: "En el navegador", text: "Entras desde la computadora o el celular. No hay que instalar nada." },
              { icon: Lock, title: "Datos separados", text: "Cada empresa tiene su propio plan contable y nadie fuera de tu equipo ve sus datos." },
              { icon: Users, title: "Tu equipo", text: "Agrega asistentes y elige qué empresas puede ver cada uno." },
              { icon: MessageCircle, title: "Ayuda por WhatsApp", text: "Escríbenos si tienes dudas con la configuración o con un asiento." },
            ].map((c, i) => (
              <Reveal key={c.title} delay={i * 80}>
                <div className="h-full rounded-2xl border border-border bg-surface p-6 transition-colors hover:border-primary/40">
                  <span className="grid size-12 place-items-center rounded-xl bg-primary-soft text-primary-soft-foreground"><c.icon className="size-6" /></span>
                  <p className="mt-5 font-semibold">{c.title}</p>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted">{c.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="preguntas" className="scroll-mt-2">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:py-24 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionTitle kicker="Preguntas frecuentes" title="Lo que más nos preguntan">
            ¿Tienes otra duda? <a href={whatsappLink()} target="_blank" rel="noopener" className="font-medium text-primary underline-offset-4 hover:underline">Escríbenos por WhatsApp</a>.
          </SectionTitle>
          <div className="divide-y divide-border rounded-2xl border border-border bg-surface">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group px-6 py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16px] font-medium">
                  {q}
                  <ChevronDown className="size-5 shrink-0 text-muted transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-24">
        <Reveal>
          <div className="navy-band relative isolate flex flex-col items-start justify-between gap-8 overflow-hidden rounded-3xl p-10 md:flex-row md:items-center md:p-14">
            <GridDots className="absolute -bottom-8 left-[42%] -z-10 size-44 text-white/10" />
            <div>
              <h2 className="text-3xl font-semibold tracking-tight text-white">¿Llevas más de 50 empresas?</h2>
              <p className="mt-3 max-w-lg text-lg text-white/75">Cuéntanos cuántos clientes tienes y te pasamos un precio por volumen.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/cotizacion" size="lg" className="bg-white text-[var(--ink)] hover:bg-white/90">Pedir cotización</ButtonLink>
              <a href={whatsappLink()} target="_blank" rel="noopener" className="inline-flex h-13 items-center gap-2 rounded-lg border border-white/25 px-6 text-[16px] font-medium text-white transition-colors hover:bg-white/10">
                <MessageCircle className="size-5" /> WhatsApp
              </a>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}

const FAQ: [string, string][] = [
  ["¿Necesito instalar algo?", "No. Funciona en el navegador de tu computadora o celular. Solo necesitas internet."],
  ["¿Puedo llevar empresas de distintos regímenes?", "Sí. Cada empresa tiene su régimen (Especial, MYPE Tributario o General) y el sistema aplica la tasa de renta y los libros que le corresponden."],
  ["¿Puedo cambiar de plan después?", "Sí. Desde la sección Suscripción subes de plan cuando lo necesites, sin perder lo que ya registraste."],
  ["¿Mis asistentes ven todas las empresas?", "No. El administrador elige qué empresas ve cada asistente."],
  ["¿Ya genera el PLE o se conecta con el SIRE?", "Todavía no. Hoy exportas los registros y libros a Excel. El PLE y el SIRE están en el plan de las siguientes versiones."],
  ["¿Puedo usar mi propio plan de cuentas?", "Sí. Cada empresa parte del PCGE y puedes agregar o editar cuentas y centros de costo."],
];

function SectionTitle({ kicker, title, children, center }: { kicker: string; title: string; children?: React.ReactNode; center?: boolean }) {
  return (
    <Reveal className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="text-[13px] font-semibold tracking-[0.1em] text-primary uppercase">{kicker}</p>
      <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h2>
      {children && <p className="mt-4 text-lg leading-relaxed text-muted">{children}</p>}
    </Reveal>
  );
}

function Feature({ icon: Icon, title, text, items, visual, reverse }: {
  icon: LucideIcon; title: string; text: string; items: string[]; visual: React.ReactNode; reverse?: boolean;
}) {
  return (
    <div className="grid items-center gap-12 lg:grid-cols-2 [&>*]:min-w-0">
      <Reveal className={reverse ? "lg:order-2" : undefined}>
        <span className="grid size-12 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm"><Icon className="size-6" /></span>
        <h3 className="mt-5 text-2xl font-semibold tracking-tight">{title}</h3>
        <p className="mt-3 text-[16px] leading-relaxed text-muted">{text}</p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {items.map((it) => (
            <li key={it} className="flex gap-2.5 text-[15px]">
              <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-success-soft"><Check className="size-3.5 text-success" /></span>
              {it}
            </li>
          ))}
        </ul>
      </Reveal>
      <Reveal delay={120} className={reverse ? "lg:order-1" : undefined}>{visual}</Reveal>
    </div>
  );
}

function MockFrame({ title, children, badge }: { title: string; children: React.ReactNode; badge?: string }) {
  return (
    <div className="relative">
      <div className="absolute -inset-3 -z-10 rounded-[1.6rem] bg-linear-to-br from-primary/10 via-transparent to-accent/15" />
      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
        <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
          <div className="flex items-center gap-2">
            <span className="size-2.5 rounded-full bg-border" /><span className="size-2.5 rounded-full bg-border" /><span className="size-2.5 rounded-full bg-border" />
            <span className="ml-3 text-sm font-medium">{title}</span>
          </div>
          {badge && <span className="text-xs text-muted">{badge}</span>}
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

function SalesMock() {
  const rows = [
    ["F001-245", "Distribuidora San Martín", "1,000.00", "180.00", "1,180.00"],
    ["F001-246", "Ferretería El Inca", "2,450.00", "441.00", "2,891.00"],
    ["B001-088", "Cliente varios", "84.75", "15.25", "100.00"],
    ["F001-247", "Inversiones Rímac", "5,300.00", "954.00", "6,254.00"],
  ];
  return (
    <MockFrame title="Registro de Ventas · Diciembre" badge="Datos de ejemplo">
      <div className="overflow-x-auto">
        <table className="w-full text-sm max-sm:block">
          <thead className="text-xs text-muted uppercase max-sm:sr-only">
            <tr><th className="pb-3 text-left font-medium">Comprobante</th><th className="pb-3 text-left font-medium">Cliente</th><th className="pb-3 text-right font-medium">Base</th><th className="pb-3 text-right font-medium">IGV</th><th className="pb-3 text-right font-medium">Total</th></tr>
          </thead>
          <tbody className="tabular divide-y divide-border max-sm:block">
            {rows.map((r) => (
              <tr key={r[0]} className="max-sm:grid max-sm:grid-cols-3 max-sm:gap-y-1.5 max-sm:py-3 max-sm:text-[13px] max-sm:[&>td]:py-0">
                <td className="py-3 font-medium">{r[0]}</td><td className="py-3 text-muted max-sm:col-span-2 max-sm:text-right">{r[1]}</td>
                <td className="py-3 text-right max-sm:text-left"><span className="block text-xs font-normal text-muted sm:hidden">Base</span>{r[2]}</td><td className="py-3 text-right text-accent-soft-foreground max-sm:text-center"><span className="block text-xs font-normal text-muted sm:hidden">IGV</span>{r[3]}</td><td className="py-3 text-right font-semibold"><span className="block text-xs font-normal text-muted sm:hidden">Total</span>{r[4]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </MockFrame>
  );
}

function BalanceMock() {
  const parts = [
    { label: "Activo", value: "S/ 184,320", w: "100%", cls: "bg-chart-1" },
    { label: "Pasivo", value: "S/ 71,940", w: "39%", cls: "bg-chart-2" },
    { label: "Patrimonio", value: "S/ 112,380", w: "61%", cls: "bg-primary/60" },
  ];
  return (
    <MockFrame title="Situación financiera · 2026" badge="Datos de ejemplo">
      <div className="space-y-5">
        {parts.map((p, i) => (
          <div key={p.label}>
            <div className="flex justify-between text-sm"><span className="text-muted">{p.label}</span><span className="tabular font-semibold">{p.value}</span></div>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-surface-2">
              <div className="animate-grow-x h-full rounded-full" style={{ width: p.w, animationDelay: `${i * 150}ms` }}><div className={`h-full w-full rounded-full ${p.cls}`} /></div>
            </div>
          </div>
        ))}
        <div className="flex items-center gap-2 rounded-lg bg-success-soft px-4 py-3 text-sm text-success">
          <Check className="size-4" /> Activo = Pasivo + Patrimonio
        </div>
      </div>
    </MockFrame>
  );
}

function TaxMock() {
  return (
    <MockFrame title="Liquidación · Diciembre" badge="Datos de ejemplo">
      <div className="space-y-3 text-sm">
        {[["IGV de ventas", "6,786.00", ""], ["IGV de compras", "− 2,813.40", "text-num-positive"], ["Pago a cuenta de renta (1%)", "377.00", ""]].map(([k, v, c]) => (
          <div key={k} className="flex justify-between border-b border-border pb-3"><span className="text-muted">{k}</span><span className={`tabular font-medium ${c}`}>{v}</span></div>
        ))}
        <div className="navy-band mt-2 flex items-center justify-between rounded-xl px-5 py-4">
          <span className="text-white/80">Total a pagar</span>
          <span className="tabular text-2xl font-semibold text-white">S/ 4,349.60</span>
        </div>
        <p className="flex items-center gap-2 pt-1 text-xs text-muted"><CalendarClock className="size-4" /> Vence según el último dígito del RUC</p>
      </div>
    </MockFrame>
  );
}

function FirmMock() {
  const clients = [
    ["0", "Comercial Los Andes S.A.C.", "MYPE", "S/ 450"],
    ["3", "Transportes Huallaga E.I.R.L.", "General", "S/ 800"],
    ["5", "Bodega Santa Rosa", "Especial", "S/ 200"],
    ["8", "Constructora Pachacútec S.A.", "General", "S/ 1,200"],
  ];
  return (
    <MockFrame title="Mis empresas" badge="Datos de ejemplo">
      <div className="mb-4 flex flex-wrap gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-primary-soft-foreground"><FolderKanban className="size-3.5" /> Cartera Ana</span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-3 py-1 text-muted"><FolderKanban className="size-3.5" /> Cartera Luis</span>
      </div>
      <ul className="space-y-2.5">
        {clients.map(([d, n, r, f]) => (
          <li key={n} className="flex items-center gap-3 rounded-xl border border-border px-4 py-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent-soft font-semibold text-accent-soft-foreground tabular">{d}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{n}</p>
              <p className="text-xs text-muted">{r}</p>
            </div>
            <span className="tabular text-sm text-muted">{f}</span>
          </li>
        ))}
      </ul>
    </MockFrame>
  );
}

function HeroPreview() {
  const bars = [42, 58, 51, 66, 74, 88];
  return (
    <div className="hero-preview mx-auto w-full max-w-[530px] min-w-0 rounded-[26px] border border-white/70 bg-white/25 p-2.5 backdrop-blur-lg sm:p-3 dark:border-white/25 dark:bg-white/10">
      <div className="rounded-[17px] border border-white/80 bg-surface/90 px-4 py-5 shadow-sm sm:p-6 dark:border-white/10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium text-muted">Ventas, julio a diciembre</p>
          <span className="text-xs text-muted">Datos de ejemplo</span>
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-2">
          <p className="tabular text-[clamp(1.6rem,2.3vw,2rem)] font-semibold tracking-[-0.05em]">S/ 248,930.00</p>
          <p className="text-xs text-muted"><span className="mr-1.5 rounded-md bg-success-soft px-1.5 py-1 font-semibold text-success">+18%</span>vs. semestre anterior</p>
        </div>
        <div className="relative mt-4 flex h-40 gap-3 px-1 sm:gap-5 sm:px-3">
          <div aria-hidden className="absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between">
            {bars.slice(1).map((h) => <div key={h} className="border-t border-dashed border-muted/20" />)}
          </div>
          {bars.map((h, i) => (
            <div key={i} className="relative flex flex-1 flex-col items-center gap-2">
              <div className="flex w-full max-w-11 flex-1 items-end">
                <div className="w-full rounded-t-md bg-linear-to-b from-chart-1 to-primary shadow-[inset_0_2px_0_#ffffff33]" style={{ height: `${h}%` }} />
              </div>
              <span className="text-xs text-muted">{["Jul", "Ago", "Set", "Oct", "Nov", "Dic"][i]}</span>
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap justify-between gap-3 border-t border-border pt-4 text-[13px] sm:text-sm">
          <div><p className="text-muted">IGV por pagar</p><p className="tabular mt-1 font-semibold">S/ 6,412.00</p></div>
          <div><p className="text-muted">Renta (1%)</p><p className="tabular mt-1 font-semibold">S/ 512.40</p></div>
          <div><p className="text-muted">Utilidad</p><p className="tabular mt-1 font-semibold text-num-positive">S/ 21,880.00</p></div>
        </div>
      </div>
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-white/25 bg-[var(--ink)]/85 px-4 py-3.5 text-white sm:px-5 dark:bg-[var(--ink)]/90">
        <div className="flex items-center gap-3">
          <span className="grid size-8 place-items-center rounded-full bg-[#98f5d5]/15 text-[#98f5d5]"><Check className="size-5" /></span>
          <div>
            <p className="text-sm font-semibold">Asiento generado</p>
            <p className="mt-0.5 text-xs text-white/80">Factura F001-245</p>
          </div>
        </div>
        <p className="tabular flex gap-3 text-[13px] font-medium">
          <span className="text-[#b1e1ff]">D 1,180.00</span>
          <span className="text-[#ffda9e]">H 1,180.00</span>
        </p>
      </div>
      <div className="glass absolute -top-7 right-5 hidden items-center gap-2 rounded-xl border border-white/65 px-4 py-3 text-[13px] font-semibold sm:flex dark:border-white/25">
        <FileSpreadsheet className="size-[18px] text-primary" /> Libro Diario.xlsx
      </div>
    </div>
  );
}
