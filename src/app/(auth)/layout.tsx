import Link from "next/link";
import { Check } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative grid min-h-dvh bg-background lg:grid-cols-[1fr_1.05fr]">
      <div className="relative z-10 flex min-w-0 flex-col px-5 py-5 sm:px-10 sm:py-7">
        <div className="flex items-center justify-between">
          <Link href="/"><Logo /></Link>
          <ThemeToggle className="border border-border" />
        </div>
        <div className="flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-[390px]">{children}</div>
        </div>
      </div>
      <div className="andes relative m-4 ml-0 hidden items-end overflow-hidden rounded-3xl p-8 lg:flex xl:p-12">
        <div className="absolute inset-0 bg-linear-to-t from-[var(--ink)]/60 via-transparent to-transparent dark:bg-[var(--ink)]/40" />
        <div className="relative w-full rounded-[22px] border border-white/25 bg-[var(--ink)]/65 p-7 text-white shadow-[inset_0_1px_0_#ffffff29,0_18px_60px_#00182726] backdrop-blur-xl xl:p-9">
          <p className="text-2xl font-semibold tracking-tight">La prueba incluye todo lo de tu plan</p>
          <ul className="mt-5 space-y-3 text-[15px] text-white/95 [&>li]:flex [&>li]:gap-3 [&_svg]:mt-1 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-[#91f5d5]">
            <li><Check /> Registro de Compras y Ventas con asiento automático</li>
            <li><Check /> Libro Diario, Libro Mayor y estados financieros</li>
            <li><Check /> IGV y pago a cuenta de renta del mes</li>
            <li><Check /> Exportación a Excel</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
