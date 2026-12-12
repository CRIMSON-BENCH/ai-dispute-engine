import type { Metadata } from "next";
import { Container, Section, Button } from "@crimson-bench/core/ui";
import { SITE } from "@/lib/site";
import { UplDisclaimer } from "@/components/legal/UplDisclaimer";
import { ApiKeysPanel } from "@/components/developers/ApiKeysPanel";

export const metadata: Metadata = {
  title: "Developers — API, MCP Server & Plugins",
  description:
    "Build on AI Dispute Engine: a REST API for demand letters, dispute responses, and contract analysis with verified citations, plus an MCP server, a Claude plugin, and a Chrome extension.",
  alternates: { canonical: `${SITE.url}/developers` },
};

const endpoints = [
  { method: "GET", path: "/api/v1/tools", desc: "List tools, fields, and prices (no key needed)." },
  { method: "POST", path: "/api/v1/demand-letter", desc: "Generate a verified-citation demand letter." },
  { method: "POST", path: "/api/v1/dispute-response", desc: "Draft a response to a letter you received." },
  { method: "POST", path: "/api/v1/am-i-screwed", desc: "Analyze a contract for risky clauses." },
  { method: "POST", path: "/api/v1/settlement-calculator", desc: "Explain a settlement range." },
];

const tiers = [
  { name: "Starter", price: "$29/mo", for: "Indie + prototypes" },
  { name: "Growth", price: "$99/mo", for: "Production apps" },
  { name: "Scale", price: "$299/mo", for: "High volume" },
  { name: "Enterprise", price: "$999+/mo", for: "White-label + SLA" },
];

const curl = `curl -X POST ${SITE.url}/api/v1/demand-letter \\
  -H "Authorization: Bearer ade_YOUR_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "input": {
      "senderName": "Jordan Lee",
      "recipientName": "Acme Property Mgmt",
      "state": "California",
      "category": "Security deposit",
      "amount": "$2,400",
      "summary": "Deposit not returned within 21 days.",
      "deadline": "14"
    }
  }'`;

export default function DevelopersPage() {
  return (
    <Section className="bg-white dark:bg-slate-950">
      <Container className="py-12 sm:py-16">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Build on {SITE.appName}</h1>
          <p className="mt-4 text-lg leading-relaxed text-slate-700 dark:text-slate-300">
            One API for demand letters, dispute responses, and contract analysis — with the same
            <strong> verified citations</strong> as the app (no hallucinated law). Plus an MCP
            server, a Claude plugin, and the &quot;Am I screwed?&quot; Chrome extension.
          </p>
        </div>

        <h2 className="mt-12 text-2xl font-bold tracking-tight">Authentication</h2>
        <p className="mt-2 max-w-3xl text-slate-600 dark:text-slate-400">
          Send your key as a bearer token. Each call is metered against your token wallet.
        </p>
        <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-900 p-4 text-sm text-slate-100">
          Authorization: Bearer ade_YOUR_KEY
        </pre>

        <h2 className="mt-12 text-2xl font-bold tracking-tight">Your API keys</h2>
        <p className="mt-2 max-w-3xl text-slate-600 dark:text-slate-400">
          Generate a key, then use it with the REST API below, the MCP server, or the Chrome
          extension. Keys meter against your token wallet; revoke any key instantly.
        </p>
        <ApiKeysPanel />

        <h2 className="mt-12 text-2xl font-bold tracking-tight">Endpoints</h2>
        <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
          <table className="w-full text-left text-sm">
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {endpoints.map((e) => (
                <tr key={e.path}>
                  <td className="whitespace-nowrap p-3 font-mono text-xs font-semibold text-brand-700 dark:text-brand-400">
                    {e.method}
                  </td>
                  <td className="whitespace-nowrap p-3 font-mono text-xs">{e.path}</td>
                  <td className="p-3 text-slate-600 dark:text-slate-400">{e.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="mt-12 text-2xl font-bold tracking-tight">Example</h2>
        <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs leading-relaxed text-slate-100">
          {curl}
        </pre>

        <h2 className="mt-12 text-2xl font-bold tracking-tight">Also available</h2>
        <ul className="mt-4 list-disc space-y-1 pl-6 text-slate-700 dark:text-slate-300">
          <li><strong>MCP server</strong> — expose the tools to any MCP client (Claude Desktop, Cursor). See the <code>mcp/</code> package.</li>
          <li><strong>Claude plugin</strong> — one-click install for Claude. See the <code>plugin/</code> package.</li>
          <li><strong>&quot;Am I screwed?&quot; Chrome extension</strong> — analyze any contract on any page. See the <code>extension/</code> package.</li>
        </ul>

        <h2 className="mt-12 text-2xl font-bold tracking-tight">Pricing</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tiers.map((t) => (
            <div key={t.name} className="rounded-xl border border-slate-200 p-5 dark:border-slate-700">
              <h3 className="font-semibold text-slate-900 dark:text-white">{t.name}</h3>
              <p className="mt-1 text-2xl font-bold">{t.price}</p>
              <p className="mt-1 text-sm text-slate-500">{t.for}</p>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <Button href="/business" variant="primary">
            Request API access →
          </Button>
        </div>

        <UplDisclaimer className="mt-12 max-w-3xl" />
      </Container>
    </Section>
  );
}
