import { LegalDoc, legalMetadata } from "@/components/legal/LegalDoc";

export const metadata = legalMetadata("dmca");

export default function Page() {
  return <LegalDoc slug="dmca" />;
}
