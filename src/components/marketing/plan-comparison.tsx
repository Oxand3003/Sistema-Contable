import { Check, Minus } from "lucide-react";
import { PLAN_LIST } from "@/modules/billing/plans";

type Cell = boolean | string;
const ROWS: [string, Cell, Cell, Cell][] = [
  ["Empresas", "1", "Hasta 50", "Sin límite"],
  ["Usuarios", "1", "2", "4"],
  ["Registro de Compras y Ventas", true, true, true],
  ["Asientos manuales", true, true, true],
  ["Libro Diario y Libro Mayor", true, true, true],
  ["Estados financieros", true, true, true],
  ["IGV y pago a cuenta de renta", true, true, true],
  ["Exportar a Excel", true, true, true],
  ["Carteras y honorarios por cliente", false, true, true],
  ["Asistentes con empresas asignadas", false, true, true],
  ["Planillas", false, "Próxima versión", "Próxima versión"],
];

export function PlanComparison() {
  return (
    <div className="rounded-2xl border border-border bg-surface shadow-card">
      <table className="w-full overflow-hidden rounded-2xl text-[15px] max-sm:block max-sm:[&_tbody]:block max-sm:[&_thead]:block max-sm:[&_tr]:grid max-sm:[&_tr]:grid-cols-3 max-sm:[&_tr]:items-start max-sm:[&_tr]:p-3 max-sm:[&_tr]:text-sm">
        <thead>
          <tr className="border-b border-border bg-surface-2/70">
            <th className="px-6 py-4 text-left font-medium text-muted max-sm:sr-only">Función</th>
            {PLAN_LIST.map((p) => (
              <th key={p.code} className="text-center font-semibold sm:px-4 sm:py-4">{p.name}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {ROWS.map(([label, ...cells]) => (
            <tr key={label} className="transition-colors hover:bg-surface-2/50">
              <td className="col-span-3 max-sm:mb-2 max-sm:text-center max-sm:font-medium sm:px-4 sm:py-3.5">{label}</td>
              {cells.map((c, i) => (
                <td key={i} className="text-center sm:px-4 sm:py-3.5">
                  {c === true ? <Check className="mx-auto size-5 text-success" aria-label="Incluido" />
                    : c === false ? <Minus className="mx-auto size-5 text-muted" aria-label="No incluido" />
                    : <span className={c === "Próxima versión" ? "text-sm text-muted" : "font-medium"}>{c}</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
