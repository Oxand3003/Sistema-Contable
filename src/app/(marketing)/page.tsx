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
      <section className="navy-band relative isolate overflow-hidden">
        <div className="grid-lines pointer-events-none absolute inset-0 -z-10" />
        <div className="aurora-blob -top-40 right-[10%] -z-10 size-[30rem] bg-[oklch(0.5_0.1_248)] opacity-30" />
        <div className="mx-auto grid max-w-6xl items-center gap-16 px-5 pt-20 pb-28 lg:grid-cols-[1.05fr_1fr] lg:pt-24 lg:pb-32">
          <div>
            <p className="animate-rise inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm text-white/85">
              <span className="animate-pulse-dot size-2 rounded-full bg-[oklch(0.78_0.12_155)]" />
              Contabilidad en línea para empresas y estudios del Perú
            </p>
            <h1 className="animate-rise mt-7 text-4xl font-semibold tracking-tight text-balance text-white sm:text-5xl lg:text-[3.4rem] lg:leading-[1.08] [animation-delay:80ms]">
              Registras el comprobante.{" "}
              <span className="text-[oklch(0.82_0.09_80)]">El asiento y los libros salen solos.</span>
            </h1>
            <p className="animate-rise mt-6 max-w-xl text-lg leading-relaxed text-white/75 text-pretty [animation-delay:160ms]">
              Lleva compras, ventas, Libro Diario, Mayor, estados financieros e IGV del mes en un solo lugar.
              Si eres contador, maneja a todos tus clientes desde la misma cuenta.
            </p>
            <div className="animate-rise mt-9 flex flex-wrap gap-3 [animation-delay:240ms]">
              <ButtonLink href="/registro" size="lg" className="bg-white text-[oklch(0.25_0.06_260)] shadow-lg hover:bg-white/90">
                Probar {TRIAL_DAYS} días gratis <ArrowRight className="size-5" />
              </ButtonLink>
              <ButtonLink href="/#planes" size="lg" variant="secondary" className="border-white/25 bg-white/5 text-white hover:bg-white/10">
                Ver precios
              </ButtonLink>
            </div>
            <ul className="animate-rise mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/70 [animation-delay:320ms]">
              {["Sin tarjeta para la prueba", "Nada que instalar", "Soporte por WhatsApp"].map((t) => (
                <li key={t} className="flex items-center gap-2"><Check className="size-4 text-[oklch(0.8_0.12_155)]" />{t}</li>
              ))}
            </ul>
          </div>
          <div className="animate-rise relative text-foreground [animation-delay:200ms]"><HeroPreview /></div>
        </div>
      </section>

      <section className="relative z-10 mx-auto -mt-14 max-w-6xl px-5">
        <div className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border shadow-card sm:grid-cols-2 lg:grid-cols-4">
          {FACTS.map((f) => (
            <div key={f.title} className="flex gap-4 bg-surface p-6">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary-soft-foreground">
                <f.icon className="size-5" />
              </span>
              <div>
                <p className="font-semibold">{f.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted">{f.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="como-funciona" className="scroll-mt-20">
        <div className="mx-auto max-w-6xl px-5 py-24">
          <SectionTitle kicker="Cómo funciona" title="Del comprobante al balance en tres pasos" />
          <div className="relative mt-16 grid gap-8 md:grid-cols-3">
            <svg className="pointer-events-none absolute top-24 left-[16%] hidden h-2 w-[68%] md:block" preserveAspectRatio="none" viewBox="0 0 100 2" aria-hidden>
              <line x1="0" x2="100" y1="1" y2="1" className="animate-dash stroke-primary/40" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            </svg>
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 120} className="relative">
                <div className="rounded-2xl border border-border bg-surface p-6 shadow-card transition-transform duration-300 hover:-translate-y-1">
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

      <section id="funciones" className="scroll-mt-20 border-y border-border bg-surface-2/60">
        <div className="mx-auto max-w-6xl space-y-24 px-5 py-24">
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

      <section id="planes" className="scroll-mt-20">
        <div className="mx-auto max-w-6xl px-5 py-24">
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
        <div className="mx-auto max-w-6xl px-5 py-24">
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

      <section id="preguntas" className="scroll-mt-20">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-24 lg:grid-cols-[0.8fr_1.2fr]">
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
              <ButtonLink href="/cotizacion" size="lg" className="bg-white text-[oklch(0.25_0.06_260)] hover:bg-white/90">Pedir cotización</ButtonLink>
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
      <p className="text-sm font-semibold tracking-wide text-accent-soft-foreground uppercase">{kicker}</p>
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
      <div className="absolute -inset-3 -z-10 rounded-[1.6rem] bg-gradient-to-br from-primary/15 via-transparent to-accent/20" />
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
        <table className="w-full min-w-[420px] text-sm">
          <thead className="text-xs text-muted uppercase">
            <tr><th className="pb-3 text-left font-medium">Comprobante</th><th className="pb-3 text-left font-medium">Cliente</th><th className="pb-3 text-right font-medium">Base</th><th className="pb-3 text-right font-medium">IGV</th><th className="pb-3 text-right font-medium">Total</th></tr>
          </thead>
          <tbody className="tabular divide-y divide-border">
            {rows.map((r) => (
              <tr key={r[0]}>
                <td className="py-3 font-medium">{r[0]}</td><td className="py-3 text-muted">{r[1]}</td>
                <td className="py-3 text-right">{r[2]}</td><td className="py-3 text-right text-accent-soft-foreground">{r[3]}</td><td className="py-3 text-right font-semibold">{r[4]}</td>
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
    <div className="relative">
      <div className="rounded-2xl border border-white/10 bg-surface p-6 shadow-2xl">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm text-muted">Ventas, julio a diciembre</p>
            <p className="tabular mt-1 text-2xl font-semibold tracking-tight whitespace-nowrap sm:text-3xl">S/ 248,930.00</p>
          </div>
          <span className="rounded-full bg-success-soft px-2.5 py-1 text-xs font-medium text-success">+18% vs. semestre anterior</span>
        </div>
        <div className="mt-7 flex h-40 items-end gap-3">
          {bars.map((h, i) => (
            <div key={i} className="flex h-full flex-1 flex-col items-center gap-2">
              <div className="flex w-full flex-1 items-end">
                <div className="animate-grow w-full rounded-t-[5px] bg-[var(--chart-1)]" style={{ height: `${h}%`, animationDelay: `${300 + i * 90}ms` }} />
              </div>
              <span className="text-xs text-muted">{["Jul", "Ago", "Set", "Oct", "Nov", "Dic"][i]}</span>
            </div>
          ))}
        </div>
        <div className="mt-6 grid grid-cols-3 gap-3 border-t border-border pt-5 text-sm">
          <div><p className="text-muted">IGV por pagar</p><p className="tabular mt-1 font-semibold">S/ 6,412.00</p></div>
          <div><p className="text-muted">Renta (1%)</p><p className="tabular mt-1 font-semibold">S/ 512.40</p></div>
          <div><p className="text-muted">Utilidad</p><p className="tabular mt-1 font-semibold text-num-positive">S/ 21,880.00</p></div>
        </div>
        <p className="mt-4 text-right text-[11px] text-muted">Datos de ejemplo</p>
      </div>
      <div className="animate-float absolute -bottom-16 -left-10 hidden w-60 rounded-xl border border-border bg-surface p-4 shadow-xl sm:block">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-lg bg-success-soft text-success"><Check className="size-5" /></span>
          <div>
            <p className="text-sm font-medium">Asiento generado</p>
            <p className="text-xs text-muted">Factura F001-245</p>
          </div>
        </div>
        <p className="tabular mt-3 flex justify-between text-sm">
          <span className="text-num-debit">D 1,180.00</span>
          <span className="text-num-credit">H 1,180.00</span>
        </p>
      </div>
      <div className="animate-float absolute -top-7 -right-4 hidden items-center gap-2.5 rounded-xl border border-border bg-surface px-4 py-3 shadow-xl [animation-delay:-3.5s] sm:flex">
        <span className="grid size-8 place-items-center rounded-lg bg-success text-white"><FileSpreadsheet className="size-4" /></span>
        <span className="text-sm font-medium">Libro Diario.xlsx</span>
      </div>
    </div>
  );
}
