# AI Dispute Engine — MCP server

Exposes the tools (demand letters, dispute responses, contract analysis, …) to any MCP client.
Every letter uses **verified citations** — no hallucinated law.

## Install

```
cd mcp
npm install
```

## Use with Claude Desktop

Add to `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "ai-dispute-engine": {
      "command": "node",
      "args": ["/absolute/path/to/mcp/server.mjs"],
      "env": {
        "ADE_API_KEY": "ade_YOUR_KEY",
        "ADE_API_BASE": "https://www.aidisputeengine.com"
      }
    }
  }
}
```

Get a key at `/developers`. Tools are discovered live from `/api/v1/tools`; calls are metered
against your token wallet. Not legal advice — self-help software only.
