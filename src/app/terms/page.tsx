import { LegalDoc, legalMetadata } from "@/components/legal/LegalDoc";

export const metadata = legalMetadata("terms");

export default function Page() {
  return <LegalDoc slug="terms" />;
}
