import "server-only";
import { requireContext } from "@/core/auth/guards";
import { currentPeriod, isPeriod } from "@/core/lib/period";
import { requireCompany } from "./companies";

type Params = Promise<{ companyId: string }>;
type Search = Promise<Record<string, string | string[] | undefined>>;

/** Carga común de toda página de empresa: sesión, empresa (con control de acceso) y periodo. */
export async function companyPage(params: Params, searchParams?: Search) {
  const ctx = await requireContext();
  const { companyId } = await params;
  const company = await requireCompany(ctx, companyId);
  const sp = (await searchParams) ?? {};
  const p = typeof sp.p === "string" ? sp.p : undefined;
  const period = isPeriod(p) ? p : currentPeriod();
  return { ctx, company, period, search: sp, base: `/panel/e/${company.id}` };
}
