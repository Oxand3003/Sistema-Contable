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
    <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-card">
      <table className="w-full min-w-[640px] text-[15px]">
        <thead>
          <tr className="border-b border-border bg-surface-2/70">
            <th className="px-6 py-4 text-left font-medium text-muted">Función</th>
            {PLAN_LIST.map((p) => (
              <th key={p.code} className="px-6 py-4 text-center font-semibold">{p.name}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {ROWS.map(([label, ...cells]) => (
            <tr key={label} className="transition-colors hover:bg-surface-2/50">
              <td className="px-6 py-3.5">{label}</td>
              {cells.map((c, i) => (
                <td key={i} className="px-6 py-3.5 text-center">
                  {c === true ? <Check className="mx-auto size-5 text-success" aria-label="Incluido" />
                    : c === false ? <Minus className="mx-auto size-5 text-muted/50" aria-label="No incluido" />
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
