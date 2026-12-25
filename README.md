# Rivelant Plugins & Official MCP

**SEO and AI search visibility (AEO) made simple.**

Official MIT-licensed plugin marketplace, **16 guided SEO & AEO workflow skills**, and hosted Streamable HTTP MCP server definition (`https://app.rivelant.com/mcp`) for **Rivelant** — synced dynamically with the official Rivelant MCP tool surface (including optional Local SEO capabilities when Local SEO is enabled).

## Quick install

| Harness / Client                                            | Install / Connect                                                                                                |
| ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Claude Code                                                 | `/plugin marketplace add Rivelant/plugins` then `/plugin install rivelant@rivelant`                              |
| OpenAI Codex / ChatGPT                                      | Add marketplace `https://github.com/Rivelant/plugins` (`.agents/plugins/marketplace.json`)                       |
| Cursor                                                      | Install from Cursor Marketplace or add `https://github.com/Rivelant/plugins` (`.cursor-plugin/marketplace.json`) |
| Gemini CLI & Antigravity                                    | `gemini extensions install https://github.com/Rivelant/plugins`                                                  |
| Agent Skills (`skills.sh`, Windsurf, OpenCode, Cline)       | `npx skills add Rivelant/plugins`                                                                                |
| VS Code, Windsurf, Zed, OpenCode, Claude Desktop (HTTP MCP) | Add Streamable HTTP MCP server `https://app.rivelant.com/mcp`                                                    |

### Claude Code

```sh
/plugin marketplace add Rivelant/plugins
/plugin install rivelant@rivelant
```

### OpenAI Codex

Register this repository's `.agents/plugins/marketplace.json` marketplace and install the `rivelant` plugin (`plugins/rivelant`).

### Cursor

Install **Rivelant** from the Cursor Plugin Marketplace, or register this repository's `.cursor-plugin/marketplace.json`.

### Gemini CLI & Antigravity

```sh
gemini extensions install https://github.com/Rivelant/plugins
```

### Agent Skills (`skills.sh` / Windsurf / OpenCode / Cline / Claude / Codex)

```sh
npx skills add Rivelant/plugins
```

### Generic Streamable HTTP MCP (VS Code / Copilot, Windsurf, Zed, OpenCode, Claude Desktop)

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

On first tool call, follow the browser OAuth prompt to sign in to your Rivelant workspace and approve access.

## Account & Credits

- **Signup trial**: Every new Rivelant account starts with a **one-time 600-credit signup trial** (no recurring monthly free tier).
- **Unified integer Credits**: All research, rank checks, AI visibility tracking, and Autopilot execution share one unified integer credit pool (1 Credit = $0.01; no separate article quota) across **Starter**, **Growth**, and **Agency** plans.
- Manage your balance and plan inside the app at [Billing](https://app.rivelant.com/billing) and [Plans](https://app.rivelant.com/plans).

## Try these prompts

- "Research keywords for my website and shortlist the best opportunities."
- "Audit my website and tell me what to fix first."
- "Map buyer personas, scenarios, and AI search intents in my AEO Demand Map."
- "Run an AI visibility audit to see why AI recommends competitors instead of us."
- "Review my Autopilot campaigns, Topic Map drafts, and what needs me this week."
- "Which pages are close to ranking in Search Console and converting in GA4?"

## Included skills (16)

| Skill                                                              | Area                  | What it does                                                                                                                                                                                                                        |
| ------------------------------------------------------------------ | --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`aeo-demand-map`](./skills/aeo-demand-map/SKILL.md)               | AEO & AI Visibility   | Build and maintain the 4-layer AEO Demand Map (Personas -> Scenarios -> Search Intents -> Optimization Units), run the unknown-question Discovery Radar, activate weekly AI tracking, and spot-check live answers across AI models. |
| [`ai-prompt-research`](./skills/ai-prompt-research/SKILL.md)       | AEO & AI Visibility   | Discover what people ask AI assistants about your market, inspect cited domains and brand gaps, check unknown-question candidates, and shortlist prompts to track.                                                                  |
| [`ai-visibility-audit`](./skills/ai-visibility-audit/SKILL.md)     | AEO & AI Visibility   | Audit how your brand appears in ChatGPT, Perplexity, Gemini, and Google AI answers, analyze recurring citations and trends, export retained data, and prioritize actions.                                                           |
| [`autopilot-campaign`](./skills/autopilot-campaign/SKILL.md)       | Autopilot & Execution | Configure Rivelant Autopilot, run quick-win and keyword campaigns end to end, claim and write or review article drafts, publish approved updates, and make day-28 outcome calls.                                                    |
| [`competitive-landscape`](./skills/competitive-landscape/SKILL.md) | SEO Research          | Map SEO market leaders across query sets, compare organic footprints and backlinks, and pinpoint winnable content themes and strategic gaps.                                                                                        |
| [`competitor-analysis`](./skills/competitor-analysis/SKILL.md)     | SEO Research          | Deep-dive one competitor's organic keywords, keyword suggestions, content themes, backlink profile, and SERP vulnerabilities.                                                                                                       |
| [`keyword-clustering`](./skills/keyword-clustering/SKILL.md)       | SEO Research          | Cluster keywords by live SERP intent, map clusters to existing or new pages, detect Search Console cannibalization, and organize saved keyword tags.                                                                                |
| [`keyword-research`](./skills/keyword-research/SKILL.md)           | SEO Research          | Discover keyword opportunities, hydrate volume and difficulty metrics, inspect local or national SERPs, manage saved keywords, and promote priority terms to rank tracking.                                                         |
| [`link-prospecting`](./skills/link-prospecting/SKILL.md)           | SEO Research          | Find editorial link prospects from SERPs and detailed competitor backlink profiles, discover public contact paths, and draft personalized outreach.                                                                                 |
| [`local-seo`](./skills/local-seo/SKILL.md)                         | Local SEO             | Manage Google Maps stores, benchmark local competitors and categories, run local rank grids, and audit Google Business Profiles, reviews, updates, and Q&A.                                                                         |
| [`rivelant-weekly`](./skills/rivelant-weekly/SKILL.md)             | Autopilot & Execution | Walk through the owner's weekly Needs-you inbox one decision at a time: articles to publish, day-28 calls, Autopilot approvals, Topic Map drafts, and organic performance alerts.                                                   |
| [`seo-audit`](./skills/seo-audit/SKILL.md)                         | Audits & Analytics    | Crawl and audit a website, manage audit history, check Google URL indexing and GA4 measurement health, verify live rankings, and deliver a prioritized action report.                                                               |
| [`seo-coach`](./skills/seo-coach/SKILL.md)                         | Setup & Reporting     | Friendly SEO and AEO coach mode that inspects your project context, Search Console, GA4, rank trackers, and saved reports to recommend the single highest-impact next workflow.                                                     |
| [`seo-project-setup`](./skills/seo-project-setup/SKILL.md)         | Setup & Reporting     | Verify MCP connectivity, research and save website basics, populate shared project memory, configure rank trackers and AI research setup, and guide Search Console and GA4 connections.                                             |
| [`seo-report`](./skills/seo-report/SKILL.md)                       | Setup & Reporting     | Write, save, update, delete, template, and share self-contained HTML reports backed by Search Console, Google Analytics (GA4), and Rivelant research.                                                                               |
| [`topic-map`](./skills/topic-map/SKILL.md)                         | Autopilot & Execution | Inspect, redraw, edit, lock, and confirm your project's Topic Authority Map clusters and pillar pages so Autopilot and content campaigns target the right gaps.                                                                     |

## Official MCP surface

Full machine-readable catalog: [`plugins/rivelant/mcp-tools.json`](./plugins/rivelant/mcp-tools.json) · Official MCP Registry manifest: [`server.json`](./server.json)

Covered MCP domains:

- **Account & Projects** — workspace identity, project setup, and shared project memory
- **Keywords & SERPs** — keyword discovery, volume/difficulty metrics, live SERPs, and saved keyword tags
- **Competitors, Domains & Backlinks** — organic footprints, competitor comparisons, and backlink profiles
- **AI Visibility Tracking & Prompt Research** — ChatGPT, Perplexity, Gemini, and Google AI visibility tracking and citations
- **AEO Demand Map, Question Radar & Prompt Explorer** — 4-layer AEO Demand Maps, unknown-question discovery, and live model spot checks
- **Rank Tracking** — desktop/mobile rank tracking schedules, history, and alerts
- **Local SEO & Google Maps** *(when Local SEO is enabled)* — store management, local rank grids, and Google Business Profile audits
- **Search Console & Google Analytics (GA4)** — first-party organic performance, indexing, and measurement health
- **Technical Site Audits** — crawls, page/issue inspection, and audit history
- **Reports, Sharing & Templates** — self-contained HTML reports, templates, and public sharing
- **Autopilot, Campaigns, Drafts & Inbox** — Autopilot configuration, campaign execution, AI review, publishing, and Needs-you inbox decisions
- **Topic Authority Map** — topic clusters, hub/spoke mapping, and confirmation workflows

## Directory submission status

See [`docs/SUBMISSION_CHECKLIST.md`](./docs/SUBMISSION_CHECKLIST.md) for the pre-flight verification and one-shot directory submission steps (Official MCP Registry, Claude Code `claude-plugins-official`, Cursor Plugin Marketplace, and OpenAI Codex).

## Links & License

- Website: [https://rivelant.com](https://rivelant.com)
- App: [https://app.rivelant.com](https://app.rivelant.com)
- Privacy policy: [https://rivelant.com/privacy](https://rivelant.com/privacy)
- Terms of service: [https://rivelant.com/terms-and-conditions](https://rivelant.com/terms-and-conditions)
- Support: [support@rivelant.com](mailto:support@rivelant.com)
- License: [MIT](./LICENSE)
