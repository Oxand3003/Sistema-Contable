import { companyPage } from "@/core/tenancy/page";
import { DocumentsPage } from "@/components/accounting/documents-page";

export default async function Page(props: { params: Promise<{ companyId: string }>; searchParams: Promise<Record<string, string>> }) {
  const { company, period } = await companyPage(props.params, props.searchParams);
  return <DocumentsPage company={company} period={period} kind="purchase" />;
}
