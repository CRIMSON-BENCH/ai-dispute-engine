# AI Dispute Engine — Claude plugin

Adds the AI Dispute Engine tools to Claude (demand letters, dispute responses, settlement
estimates, contract analysis), all with **verified citations** — never hallucinated law.

- `.claude-plugin/plugin.json` — plugin manifest.
- `.mcp.json` — wires the plugin to the MCP server (`@crimson-bench/ade-mcp`, run via `npx`).

Set `ADE_API_KEY` (get one at `/developers`). Calls are metered against your token wallet.

**Self-help software, not a law firm. Not legal advice.**
