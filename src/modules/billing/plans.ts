/**
 * Catálogo de planes: fuente única de verdad para el sitio público (RF39) y
 * para los topes que se validan al crear empresas y usuarios.
 * Para cambiar precios o límites, edita solo este archivo.
 */
export type PlanCode = "esencial" | "estudio" | "vip";
export type Feature = "accounting" | "payroll" | "firm_panel" | "sunat_validator";

export interface Plan {
  code: PlanCode;
  name: string;
  priceCents: number; // mensual, en soles
  maxCompanies: number | null; // null = ilimitado
  maxUsers: number;
  features: Feature[];
  tagline: string;
  highlights: string[];
  featured?: boolean;
}

export const PLANS: Record<PlanCode, Plan> = {
  esencial: {
    code: "esencial",
    name: "Esencial",
    priceCents: 5900,
    maxCompanies: 1,
    maxUsers: 1,
    features: ["accounting", "sunat_validator"],
    tagline: "Para la empresa que lleva su propia contabilidad.",
    highlights: ["1 empresa", "1 usuario", "Registro de Compras y Ventas", "Libros y estados financieros", "IGV y renta del mes"],
  },
  estudio: {
    code: "estudio",
    name: "Estudio",
    priceCents: 13900,
    maxCompanies: 50,
    maxUsers: 2,
    features: ["accounting", "sunat_validator", "payroll", "firm_panel"],
    tagline: "Para el contador que lleva varios clientes.",
    highlights: ["Hasta 50 empresas", "2 usuarios", "Todo lo del plan Esencial", "Carteras y honorarios por cliente", "Planillas (próxima versión)"],
    featured: true,
  },
  vip: {
    code: "vip",
    name: "VIP",
    priceCents: 21900,
    maxCompanies: null,
    maxUsers: 4,
    features: ["accounting", "sunat_validator", "payroll", "firm_panel"],
    tagline: "Para estudios con más de 50 clientes o con equipo.",
    highlights: ["Empresas sin límite", "4 usuarios", "Todo lo del plan Estudio"],
  },
};

export const PLAN_LIST: Plan[] = [PLANS.esencial, PLANS.estudio, PLANS.vip];
export const TRIAL_DAYS = 14;

export function getPlan(code: string): Plan {
  const plan = PLANS[code as PlanCode];
  if (!plan) throw new Error(`Plan desconocido: ${code}`);
  return plan;
}

export function isPlanCode(code: string): code is PlanCode {
  return code in PLANS;
}
