import { ToolPage, toolMetadata } from "@/components/tools/ToolPage";

export const metadata = toolMetadata("demand-letter");

export default function Page() {
  return <ToolPage slug="demand-letter" />;
}
