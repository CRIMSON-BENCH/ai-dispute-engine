import { LegalDoc, legalMetadata } from "@/components/legal/LegalDoc";

export const metadata = legalMetadata("refunds");

export default function Page() {
  return <LegalDoc slug="refunds" />;
}
