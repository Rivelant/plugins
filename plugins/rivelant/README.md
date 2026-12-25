# Rivelant

SEO and AI search visibility (AEO) made simple.

Rivelant connects your AI assistant to live SEO and AI search visibility (AEO / GEO) data, Search Console and Google Analytics (GA4), technical site audits, 4-layer AEO Demand Maps, Topic Authority Maps, and Autopilot campaigns — grounded in your saved project context.

This plugin ships **16 guided workflow skills** and connects directly to the hosted Rivelant Streamable HTTP MCP server (`https://app.rivelant.com/mcp`), exposing the full official Rivelant MCP tool surface (including optional Local SEO capabilities when Local SEO is active).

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

You need a Rivelant account to connect. New accounts start with a **one-time 600-credit signup trial** (no recurring monthly free tier), then scale with **unified integer Credits** (1 Credit = $0.01; no separate article quota) across Starter, Growth, and Agency plans.

View your balance and plans in the app under [Billing](https://app.rivelant.com/billing) and [Plans](https://app.rivelant.com/plans).

## Try it

- "Research keywords for my website and shortlist the best opportunities."
- "Audit my website and tell me what to fix first."
- "Map buyer personas, scenarios, and AI search intents in my AEO Demand Map."
- "Run an AI visibility audit to see why AI recommends competitors instead of us."
- "Review my Autopilot campaigns, Topic Map drafts, and what needs me this week."
- "Which pages are close to ranking in Search Console and converting in GA4?"

## Included skills (16)

| Skill                   | Area                  | What it does                                                                                                                                                                                                                        |
| ----------------------- | --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `aeo-demand-map`        | AEO & AI Visibility   | Build and maintain the 4-layer AEO Demand Map (Personas -> Scenarios -> Search Intents -> Optimization Units), run the unknown-question Discovery Radar, activate weekly AI tracking, and spot-check live answers across AI models. |
| `ai-prompt-research`    | AEO & AI Visibility   | Discover what people ask AI assistants about your market, inspect cited domains and brand gaps, check unknown-question candidates, and shortlist prompts to track.                                                                  |
| `ai-visibility-audit`   | AEO & AI Visibility   | Audit how your brand appears in ChatGPT, Perplexity, Gemini, and Google AI answers, analyze recurring citations and trends, export retained data, and prioritize actions.                                                           |
| `autopilot-campaign`    | Autopilot & Execution | Configure Rivelant Autopilot, run quick-win and keyword campaigns end to end, claim and write or review article drafts, publish approved updates, and make day-28 outcome calls.                                                    |
| `competitive-landscape` | SEO Research          | Map SEO market leaders across query sets, compare organic footprints and backlinks, and pinpoint winnable content themes and strategic gaps.                                                                                        |
| `competitor-analysis`   | SEO Research          | Deep-dive one competitor's organic keywords, keyword suggestions, content themes, backlink profile, and SERP vulnerabilities.                                                                                                       |
| `keyword-clustering`    | SEO Research          | Cluster keywords by live SERP intent, map clusters to existing or new pages, detect Search Console cannibalization, and organize saved keyword tags.                                                                                |
| `keyword-research`      | SEO Research          | Discover keyword opportunities, hydrate volume and difficulty metrics, inspect local or national SERPs, manage saved keywords, and promote priority terms to rank tracking.                                                         |
| `link-prospecting`      | SEO Research          | Find editorial link prospects from SERPs and detailed competitor backlink profiles, discover public contact paths, and draft personalized outreach.                                                                                 |
| `local-seo`             | Local SEO             | Manage Google Maps stores, benchmark local competitors and categories, run local rank grids, and audit Google Business Profiles, reviews, updates, and Q&A.                                                                         |
| `rivelant-weekly`       | Autopilot & Execution | Walk through the owner's weekly Needs-you inbox one decision at a time: articles to publish, day-28 calls, Autopilot approvals, Topic Map drafts, and organic performance alerts.                                                   |
| `seo-audit`             | Audits & Analytics    | Crawl and audit a website, manage audit history, check Google URL indexing and GA4 measurement health, verify live rankings, and deliver a prioritized action report.                                                               |
| `seo-coach`             | Setup & Reporting     | Friendly SEO and AEO coach mode that inspects your project context, Search Console, GA4, rank trackers, and saved reports to recommend the single highest-impact next workflow.                                                     |
| `seo-project-setup`     | Setup & Reporting     | Verify MCP connectivity, research and save website basics, populate shared project memory, configure rank trackers and AI research setup, and guide Search Console and GA4 connections.                                             |
| `seo-report`            | Setup & Reporting     | Write, save, update, delete, template, and share self-contained HTML reports backed by Search Console, Google Analytics (GA4), and Rivelant research.                                                                               |
| `topic-map`             | Autopilot & Execution | Inspect, redraw, edit, lock, and confirm your project's Topic Authority Map clusters and pillar pages so Autopilot and content campaigns target the right gaps.                                                                     |

## Links

- [Rivelant](https://rivelant.com)
- [Public plugin repository](https://github.com/Rivelant/plugins)
- [Billing & Credits](https://app.rivelant.com/billing)
- [Privacy policy](https://rivelant.com/privacy)
- [Terms of service](https://rivelant.com/terms-and-conditions)
- Support: [support@rivelant.com](mailto:support@rivelant.com)
