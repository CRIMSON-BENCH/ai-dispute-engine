import { LegalDoc, legalMetadata } from "@/components/legal/LegalDoc";

export const metadata = legalMetadata("privacy");

export default function Page() {
  return <LegalDoc slug="privacy" />;
}
