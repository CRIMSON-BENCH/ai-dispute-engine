#!/usr/bin/env node
// AI Dispute Engine — MCP server (BUILD-SPEC §3.9).
// Exposes the tools to any MCP client (Claude Desktop, Cursor, …) by calling the public API.
// Env: ADE_API_KEY (ade_...), ADE_API_BASE (default https://www.aidisputeengine.com).
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  ListToolsRequestSchema,
  CallToolRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

const API_BASE = process.env.ADE_API_BASE || "https://www.aidisputeengine.com";
const API_KEY = process.env.ADE_API_KEY;
const UPL =
  "AI Dispute Engine is self-help software, not a law firm, and does not provide legal advice.";

const server = new Server(
  { name: "ai-dispute-engine", version: "1.0.0" },
  { capabilities: { tools: {} } },
);

async function fetchTools() {
  const r = await fetch(`${API_BASE}/api/v1/tools`);
  const d = await r.json();
  return d.tools ?? [];
}

server.setRequestHandler(ListToolsRequestSchema, async () => {
  const tools = await fetchTools();
  return {
    tools: tools.map((t) => ({
      name: t.slug,
      description: `${t.title} — ${t.blurb}`,
      inputSchema: {
        type: "object",
        properties: Object.fromEntries(
          t.fields.map((f) => [f.name, { type: "string", description: f.label }]),
        ),
        required: t.fields.filter((f) => f.required).map((f) => f.name),
      },
    })),
  };
});

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  if (!API_KEY) {
    return {
      content: [{ type: "text", text: "Set ADE_API_KEY to use AI Dispute Engine." }],
      isError: true,
    };
  }
  const { name, arguments: args } = req.params;
  const r = await fetch(`${API_BASE}/api/v1/${name}`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${API_KEY}` },
    body: JSON.stringify({ input: args }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) {
    return { content: [{ type: "text", text: `Error: ${d.error ?? r.status}` }], isError: true };
  }
  let text = d.text ?? "";
  if (d.citations?.sources?.length) {
    text +=
      "\n\nVerified citations:\n" +
      d.citations.sources.map((s) => `- ${s.citation}${s.url ? ` (${s.url})` : ""}`).join("\n");
  }
  text += `\n\n⚖ ${UPL}`;
  return { content: [{ type: "text", text }] };
});

const transport = new StdioServerTransport();
await server.connect(transport);
