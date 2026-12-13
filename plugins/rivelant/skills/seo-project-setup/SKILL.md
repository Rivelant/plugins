---
name: seo-project-setup
description: Populate a project's shared Rivelant context — site scope, goals, positioning, competitors, key pages, and preferences — plus MCP checks and Search Console intake.
---

# Rivelant SEO Project Setup

## Goal

Interview the user once about one website or SEO project, and store the answers in that project's shared context in Rivelant with `update_project_context`. That context is read by every other skill and by the user on the project's Context page (in the sidebar under AI) — so it survives new sessions, new machines, and new agents. This is a context setup workflow, not a full audit.

## Tone

Be friendly, practical, and structured. Ask questions in small batches. Explain why each item matters only when useful. Do not overwhelm a beginner with jargon.

## Where the answers go

Two project-context MCP tools do all the writing. Both are free — they spend no credits.

- `get_project_context(projectId)`: everything already known about the project, plus a `missingSections` list.
- `update_project_context(projectId, updates)`: a list of patch ops. The ones this skill uses:
  - `{ section: "business_overview" | "current_goal" | "positioning" | "writing_preferences", content }`
  - `{ addCompetitors: [{ domain, name?, notes? }] }`
  - `{ addKeyPages: [{ url, role: "hub" | "spoke" | "money" | "other", topic?, notes? }] }`
  - `{ customSection: "<slug>", title?, content }` for anything that does not fit a typed section
  - `{ appendResearchLog: { summary } }` when this session spends credits

Write in batches as the interview progresses — do not hold every answer until the end. Sections are prose (~4,000 characters each), so a few tight paragraphs, not a transcript.

## Checklist

### 1. Verify Rivelant MCP and resolve the project

Writes need a `projectId`, so do this first:

1. Use `whoami` if available.
2. Use `list_projects` to confirm the user can access projects.
3. Match the project to the website/domain they want to rank for.
4. If the project list is ambiguous, ask the user which project should be used.
5. If no project matches, offer to create one with `create_project`.
6. If the MCP is unavailable, tell the user to connect Rivelant MCP; without it, nothing can be saved.

Do not run research tools just to test connectivity; `whoami` and `list_projects` are enough.

### 2. Read what is already there

Call `get_project_context` and `get_workbench`. Show the user a short summary of what Rivelant already knows and what is missing: `get_workbench`'s `setup` lists what the project still lacks (the site, connections, context sections, markets, local stores, Autopilot, AI and rank tracking), most impact first. Confirm or correct existing entries rather than re-asking questions that are already answered — this skill is often re-run after another skill filled in part of the context.

The interview below fills the `project_context` item; leave the other items for step 9. If the first item is `domain`, settle the site first: nothing else can be set up without it. When the user wants Rivelant to bootstrap missing basics, competitors, and seed topics from their live website, warn them that `research_project_website` spends credits (no preview), get their yes, review the returned competitors with them, and save confirmed values with `save_project_website_setup` (free; existing values are never overwritten). If a site already has basics saved and only needs Prompt Research keywords seeded, ask before calling `complete_ai_research_setup`.

### 3. Collect website scope

Ask for:

- Primary website/domain
- Additional domains or subdomains
- Important products, services, categories, or pages
- Target countries/languages
- Whether the site is new, established, migrating, or recovering from a drop
- CMS or publishing workflow, if relevant

Write the durable parts to `business_overview`: what the business does, who it is for, the target markets/locales, and the site's current stage.

### 4. Capture goals

Ask the user what they want from SEO:

- More qualified leads
- More signups/trials
- More ecommerce revenue
- More newsletter/audience growth
- More brand/category awareness
- Recovery from traffic loss
- Better ranking for specific pages

Ask for success metrics and timeframe. If goals are vague, help turn them into measurable goals such as "increase non-branded organic signups" or "rank top 10 for 20 buying-intent terms."

Write the result to `current_goal`, including the metric and timeframe.

### 5. Capture positioning and strategy context

Ask what research they have already done about the company, product, audience, and competitors. Request any notes, docs, customer interviews, positioning docs, pitch decks, landing pages, or strategy memos they can share.

Probe for:

- Who the product or site is for
- What pain it solves
- Why users choose it over alternatives
- Competitors and substitutes
- Strong opinions or positioning claims
- Best customers and bad-fit customers
- Existing content that already converts
- Topics they do not want to target

If the user has not done this yet, offer to help research positioning using the company website, competitor pages, reviews, forums, and web search.

Write to `positioning`: audience, the problem, the differentiator, and any claims the user wants defended. Ask about voice, banned words or phrases, and topics to avoid, and write those to `writing_preferences` — content-drafting workflows read that section.

### 6. Save competitors

Turn the competitors and substitutes from step 5 into `addCompetitors` entries: one row per domain, with a short `notes` line on why they matter ("direct competitor, owns the comparison pages"). If the user is unsure who competes in search, `find_serp_competitors` on a handful of seed keywords will name them — confirm the list with the user before saving, and log the spend.

Competitors saved here are reused by `competitive-landscape`, `competitor-analysis`, and `link-prospecting`.

### 7. Inventory key assets

Ask for or discover:

- Sitemap or important URL list
- Current blog/resources/content library
- Product/category/feature pages
- Existing keyword lists
- Current rank trackers
- Backlink or PR assets
- Linkable assets such as studies, templates, tools, datasets, calculators, or original opinions

Save the pages that actually matter with `addKeyPages` — money pages, topic hubs, and the linkable assets. This is a curated shortlist, not a site inventory: 10 to 30 URLs is normal. Give each one a `role` and, where known, the `topic` it targets.

### 8. Connect Google Search Console

GSC is the richest first-party signal: existing impressions, near-ranking terms, cannibalization, and pages that already have search demand.

**Preferred (hosted): connect it natively.** On the project's Integrations page (the `gsc` setup item's `url`), connect Google Search Console and pull live data with `get_search_console_performance`. Once connected, the agent reads it directly in `keyword-research` and `keyword-clustering` — no manual files to maintain.

**Fallback (self-hosted, or if the user prefers files):** ask the user to export CSVs from Search Console into a local working folder (see step 10).

Recommended exports:

- Queries: last 3 months and last 16 months if available
- Pages: last 3 months and last 16 months if available
- Query + page combinations when possible
- Countries/devices if relevant

Ask them to drop files into `gsc/` and use names like:

```text
gsc/queries-last-3-months.csv
gsc/pages-last-3-months.csv
gsc/queries-last-16-months.csv
gsc/pages-last-16-months.csv
```

### 9. Finish the remaining setup items

Read `get_workbench` again and offer the items still in `setup`, in its order, the `required` ones first: the rest are optional, so say so and do not press them:

- An item with a `url` (Search Console, CMS, Google Analytics, pending markets, a local store's map searches) is finished by the owner in the app: give them the link and never attempt a Google or CMS sign-in yourself.
- An item with `tools` is finished by calling them with the user, with the `args` it gives (a weekly schedule for a new rank tracker, or the `trackerId` of an empty one to fill). When it is marked `credits: true`, say what it will spend in unified integer credits (the estimate tool it names, or for Autopilot what `set_autopilot`'s preview says) and wait for the user's yes before calling.
- For **rank tracking setup**, inspect existing trackers first with `get_rank_tracker`. Create one with `create_rank_tracker` (use `search_serp_locations` first when city/regional tracking needs a verbatim `locationName`). Before adding keywords to a scheduled tracker or running a live check, quote the credit cost with `estimate_rank_tracker_cost` (queued: 1 credit per 2 keywords; live: 2 credits per keyword; active Starter, Growth, and Agency plans have no fixed keyword-unit cap), then only after explicit approval call `add_rank_tracking_keywords` (`maxEstimatedScheduledCheckCredits`), `pin_rank_tracking_keywords`, `remove_rank_tracking_keywords`, or `run_rank_tracker` (`maxCostCredits`). A rank tracker checked only when run (`off`) cannot be rescheduled from here: read it and tell the user, without offering a paid run as setup.

Skip what the user does not want now; it stays in `setup` for next time.

### 10. Set up a local folder only for file work

Project knowledge lives in Rivelant, not on disk. A local folder is still useful for the things that are actually files: GSC CSV exports, crawls, drafts, briefs, and reports.

If the user wants one, suggest `~/SEO/<company-or-site>/` or a folder beside the website/content repo, with a structure like:

```text
seo-workspace/
  gsc/
  drafts/
  reports/
```

Do not create folders unless the user asks, and do not duplicate goals, positioning, or competitors into a local file — that is what the project context is for.

### 11. Recommend first workflow

After intake, recommend one next Rivelant workflow:

- `seo-audit`: when the site already exists and the user wants to know what to fix or do first, especially if they are new to SEO
- `aeo-demand-map`: when they want to map buyer personas, scenarios, and AI search intents or discover unknown AI questions
- `topic-map`: when they want to build and confirm their Topic Authority Map clusters and pillar pages
- `autopilot-campaign`: when they are ready to configure Autopilot or launch quick-win / keyword campaigns
- `keyword-research`: when the user needs ideas from seed topics
- `keyword-clustering`: when they have keywords or GSC data to map to pages
- `competitive-landscape`: when the market is unclear
- `competitor-analysis`: when they know a competitor to study
- `link-prospecting`: when they have a linkable asset or target page
- `local-seo`: when they run physical stores or service areas on Google Maps (when Local SEO is active on the server)

## Output format

Use a checklist with statuses:

| Step | Status | Notes | Next action |
| ---- | ------ | ----- | ----------- |

Then summarize:

- Rivelant MCP/project status
- Sites in scope
- Goals
- Known positioning
- Competitors saved
- Key pages saved
- Search Console status and any local files
- Sections still missing from project context
- Setup items still open in `get_workbench`, each with its link or tool
- Recommended next workflow

Tell the user they can read and edit everything saved here on the project's Context page, in the sidebar under AI.

## Guardrails

- Keep setup lightweight. The user should feel oriented, not assigned homework.
- Confirm facts with the user before writing them. Inferences from the site are fine to propose, but they get saved as agreed answers, not guesses.
- Do not pretend a GSC CSV has been uploaded unless you can see it, and do not claim Search Console is connected unless `get_search_console_performance` confirms it (it returns a "not connected" message otherwise).
- Keep project setup focused on setup and context unless the user asks for live research. If a step does spend credits, append a research log entry so other skills do not re-buy it.
- If web search or scraping is used for positioning research, distinguish source evidence from inference.
- Overwriting a section replaces it. When context already exists, merge the new answers into the existing prose instead of discarding it.
