# Rivelant

AI search visibility (AEO) and growth autopilot made simple.

Rivelant connects your AI assistant to live AI search visibility (AEO / GEO) data, Search Console and Google Analytics (GA4), technical site audits, 4-layer AEO Demand Maps, citation diagnostics, brand guardrails, and Autopilot campaigns — grounded in your saved project context.

This plugin ships **9 guided workflow skills** and connects directly to the hosted Rivelant Streamable HTTP MCP server (`https://app.rivelant.com/mcp`), exposing the full official Rivelant MCP tool surface.

## Install

### Claude Code

```sh
/plugin marketplace add Rivelant/plugins
/plugin install rivelant@rivelant
```

### OpenAI Codex

Add the Rivelant marketplace from `https://github.com/Rivelant/plugins` (`.agents/plugins/marketplace.json`) or install the `rivelant` plugin from `plugins/rivelant`.

### Cursor

Install **Rivelant** from the Cursor Plugin Marketplace or add `https://github.com/Rivelant/plugins` (`.cursor-plugin/marketplace.json`).

### Gemini CLI & Antigravity

```sh
gemini extensions install https://github.com/Rivelant/plugins
```

### Agent Skills (skills.sh / Windsurf / OpenCode / Cline / Claude / Codex)

```sh
npx skills add Rivelant/plugins
```

### Any MCP Client (VS Code, Windsurf, Zed, OpenCode, Claude Desktop)

Connect via Streamable HTTP MCP:

```json
{
  "mcpServers": {
    "rivelant": {
      "type": "http",
      "url": "https://app.rivelant.com/mcp"
    }
  }
}
```

When your client runs its first Rivelant tool, follow the OAuth prompt to sign in and approve access.

## Account & Credits

You need a Rivelant account to connect. Choose **Starter**, **Growth**, or **Agency** to unlock **unified integer Credits** (1 Credit = $0.01; no separate article quota and no recurring free tier).

View your balance and plans in the app under [Billing](https://app.rivelant.com/billing) and [Plans](https://app.rivelant.com/plans).

## Try it

- "Map buyer personas, scenarios, and AI search intents in my AEO Demand Map."
- "Run an AI visibility audit to see why AI recommends competitors instead of us."
- "Audit my website and tell me what to fix first."
- "Review my Autopilot campaigns and what needs me this week."
- "Which pages are close to ranking in Search Console and converting in GA4?"

## Included skills (9)

| Skill                 | Area                  | What it does                                                                                                                                                                                                                        |
| --------------------- | --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `aeo-demand-map`      | AEO & AI Visibility   | Build and maintain the 4-layer AEO Demand Map (Personas -> Scenarios -> Search Intents -> Optimization Units), run the unknown-question Discovery Radar, activate weekly AI tracking, and spot-check live answers across AI models. |
| `ai-prompt-research`  | AEO & AI Visibility   | Discover what people ask AI assistants about your market, inspect cited domains and brand gaps, check unknown-question candidates, and shortlist prompts to track.                                                                  |
| `ai-visibility-audit` | AEO & AI Visibility   | Audit how your brand appears in ChatGPT, Perplexity, Gemini, and Google AI answers, analyze recurring citations and trends, export retained data, and prioritize actions.                                                           |
| `autopilot-campaign`  | Autopilot & Execution | Configure Rivelant Autopilot, run quick-win and keyword campaigns end to end, claim and write or review article drafts, publish approved updates, and make day-28 outcome calls.                                                    |
| `rivelant-weekly`     | Autopilot & Execution | Walk through the owner's weekly Needs-you inbox one decision at a time: articles to publish, day-28 calls, Autopilot approvals, and organic performance alerts.                                                                     |
| `seo-audit`           | Audits & Analytics    | Crawl and audit a website, manage audit history, check Google URL indexing and GA4 measurement health, and deliver a prioritized action report.                                                                                     |
| `seo-coach`           | Setup & Reporting     | Friendly AEO and search coach mode that inspects your project context, Search Console, GA4, and saved reports to recommend the single highest-impact next workflow.                                                                 |
| `seo-project-setup`   | Setup & Reporting     | Verify MCP connectivity, research and save website basics, populate shared project memory, configure AI research setup and Autopilot, and guide Search Console and GA4 connections.                                                 |
| `seo-report`          | Setup & Reporting     | Write, save, update, delete, template, and share self-contained HTML reports backed by Search Console, Google Analytics (GA4), and Rivelant AEO research.                                                                           |

## Links

- [Rivelant](https://rivelant.com)
- [Public plugin repository](https://github.com/Rivelant/plugins)
- [Billing & Credits](https://app.rivelant.com/billing)
- [Privacy policy](https://rivelant.com/privacy)
- [Terms of service](https://rivelant.com/terms-and-conditions)
- Support: [support@rivelant.com](mailto:support@rivelant.com)
