import { getPlan, type Feature } from "./plans";

export type LimitCheck = { ok: true } | { ok: false; reason: string };

/** Reglas puras de topes por plan: se prueban sin base de datos. */
export function canAddCompany(planCode: string, currentCompanies: number): LimitCheck {
  const plan = getPlan(planCode);
  if (plan.maxCompanies !== null && currentCompanies >= plan.maxCompanies) {
    return {
      ok: false,
      reason: `Tu plan ${plan.name} admite ${plan.maxCompanies} empresa${plan.maxCompanies === 1 ? "" : "s"}. Mejora tu plan para agregar más.`,
    };
  }
  return { ok: true };
}

export function canAddUser(planCode: string, currentUsers: number): LimitCheck {
  const plan = getPlan(planCode);
  if (currentUsers >= plan.maxUsers) {
    return {
      ok: false,
      reason: `Tu plan ${plan.name} admite ${plan.maxUsers} usuario${plan.maxUsers === 1 ? "" : "s"}. Mejora tu plan para invitar a más personas.`,
    };
  }
  return { ok: true };
}

/** Al bajar de plan, lo que ya existe no puede superar los topes del plan nuevo. */
export function canSwitchPlan(targetCode: string, usage: { companies: number; users: number }): LimitCheck {
  const plan = getPlan(targetCode);
  if (plan.maxCompanies !== null && usage.companies > plan.maxCompanies) {
    return { ok: false, reason: `Tienes ${usage.companies} empresas y el plan ${plan.name} admite ${plan.maxCompanies}.` };
  }
  if (usage.users > plan.maxUsers) {
    return { ok: false, reason: `Tienes ${usage.users} usuarios y el plan ${plan.name} admite ${plan.maxUsers}.` };
  }
  return { ok: true };
}

export function hasFeature(planCode: string, feature: Feature): boolean {
  return getPlan(planCode).features.includes(feature);
}
