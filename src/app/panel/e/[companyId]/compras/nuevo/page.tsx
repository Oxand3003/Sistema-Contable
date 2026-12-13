import { companyPage } from "@/core/tenancy/page";
import { NewDocumentPage } from "@/components/accounting/new-document-page";

export default async function Page(props: { params: Promise<{ companyId: string }> }) {
  const { company } = await companyPage(props.params);
  return <NewDocumentPage company={company} kind="purchase" />;
}
