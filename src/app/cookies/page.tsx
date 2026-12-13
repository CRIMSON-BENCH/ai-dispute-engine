import { LegalDoc, legalMetadata } from "@/components/legal/LegalDoc";

export const metadata = legalMetadata("cookies");

export default function Page() {
  return <LegalDoc slug="cookies" />;
}
