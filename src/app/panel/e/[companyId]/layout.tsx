import { requireContext } from "@/core/auth/guards";
import { requireCompany } from "@/core/tenancy/companies";

export default async function CompanyLayout({ children, params }: { children: React.ReactNode; params: Promise<{ companyId: string }> }) {
  const ctx = await requireContext();
  await requireCompany(ctx, (await params).companyId);
  return children;
}
