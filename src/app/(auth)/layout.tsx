import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col px-6 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Link href="/"><Logo /></Link>
          <ThemeToggle />
        </div>
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm">{children}</div>
        </div>
      </div>
      <div className="gradient-surface relative hidden overflow-hidden lg:block">
        <div className="relative flex h-full flex-col justify-end p-14 text-white">
          <p className="text-2xl font-semibold">La prueba incluye todo lo de tu plan</p>
          <ul className="mt-6 max-w-md space-y-3 text-[15px] text-white/85">
            <li>Registro de Compras y Ventas con asiento automático</li>
            <li>Libro Diario, Libro Mayor y estados financieros</li>
            <li>IGV y pago a cuenta de renta del mes</li>
            <li>Exportación a Excel</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
