import "server-only";
import { redirect } from "next/navigation";
import { getContext, type Role, type TenantContext } from "./session";

export async function requireContext(): Promise<TenantContext> {
  const ctx = await getContext();
  if (!ctx) redirect("/ingresar");
  return ctx;
}

export class ForbiddenError extends Error {
  constructor(message = "No tienes permiso para esta acción.") {
    super(message);
  }
}

export function assertRole(ctx: TenantContext, ...roles: Role[]) {
  if (!roles.includes(ctx.role)) throw new ForbiddenError();
}

export const canManageCompanies = (ctx: TenantContext) => ctx.role !== "assistant";
