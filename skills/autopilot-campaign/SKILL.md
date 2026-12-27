---
name: autopilot-campaign
description: Configure Rivelant Autopilot, launch and manage quick-win or keyword SEO/AEO campaigns, hand targets to Autopilot or claim and write drafts directly, run AI review, publish approved changes, and make day-28 outcome calls.
---

# Rivelant Autopilot & Campaigns

## Goal

Operate Rivelant's end-to-end execution loop safely: configure Autopilot pace, spend caps, and publishing rules; launch and manage quick-win and keyword campaigns; queue targets to Autopilot or write and review drafts directly as the agent; publish verified updates to the connected CMS; and judge day-28 outcomes (`keep`, `again`, or `rollback`).

For a lightweight weekly owner check-in that clears only the "Needs you" inbox one item at a time, use `rivelant-weekly`. For 4-layer AEO Demand Map editing, use `aeo-demand-map`.

## Project context

The project-context tools are free and shared with the app and other agents.

1. Resolve the project with `list_projects` (check `markets` if the site has multiple locales) and confirm account access/credits with `whoami`.
2. Call `get_project_context` before creating campaigns or writing drafts so every brief and article matches `business_overview`, `positioning`, `writing_preferences`, `competitors`, and `keyPages`.
3. Call `get_workbench` and `get_autopilot` to understand active campaigns, inbox items waiting on the owner, current Autopilot pace/caps/publishing levels, and whether any CMS or Google integration is missing.
4. On finish, write back any new durable strategy preferences or key pages with `update_project_context`.

## Rivelant MCP tools

### Workbench, Autopilot & Inbox
- `get_workbench`: project command center — `nextStep`, prioritized `inbox` rows (with `kind`, `key`, `marketId`, `url`), `setup`, Autopilot status, and campaign cards. Free.
- `get_autopilot`: read Autopilot's current status (on/off, pace, monthly spend cap, spend to date, publishing levels for `newArticle`, `meta`, and `refreshAi`, day-28 rules, Monday email, and recent activity). Free.
- `set_autopilot`: change Autopilot settings (requires Growth or Agency plan). Turning Autopilot on, raising/removing the cap, or allowing autonomous publishing (`auto_publish`, `newArticle: "flagged" | "auto"`, `ownArticlesAlone`, `managed`, `autoMode: "full"`) requires a two-step preview -> `confirm: true` flow.
- `decide_autopilot_item`: act on an Autopilot inbox item (`approve`, `reject`, `ask_first`, `defer`, `promote`, `move_up`, or `acknowledge` a rollback). Approving a draft, title, or internal links changes the live site and previews first; approving a proposal starts paid Autopilot writing immediately after user yes.
- `defer_inbox_item`: defer a drawer-backed inbox row until the next Monday email ("next week"). Free.

### Campaigns & Lifecycle
- `list_campaigns`: list active campaigns (or include `history: true` for ended/superseded campaigns). Free.
- `get_campaign`: read one campaign's full board (`open`, `writing`, `review`, `accepting`, `observing`, `settled`), funnel summary, and folded targets. Free.
- `get_campaign_target`: inspect one target's full brief, round state, AI review verdict, unanswered `[[ask:]]` questions, clicks measured, and day-28 result (`details: true` adds competitor page, Search Console queries, and AI answers). Free.
- `create_quick_win_campaign`: start or refresh a market's free quick-win campaign from Search Console pages ranking 8–20 with low CTR. Note: creating a project's first campaign can switch Autopilot on at default levels where the plan allows it — get the owner's yes first if Autopilot is currently off.
- `create_keyword_campaign`: turn researched or saved keywords into a ready keyword campaign (one article per keyword, deduplicated). Two-step flow: call once without `confirm` to inspect kept vs. skipped keywords, then call with `confirm: true`. Free.
- `queue_campaign_targets`: hand ready backlog targets to Autopilot (requires Growth or Agency with Autopilot on). Full Autopilot article generation charges **500 unified credits** (1 free re-edit, then 100 credits per additional rewrite; no separate article quota). Always call once without `confirm` to preview, then with `confirm: true` after approval.
- `update_campaign_target`: set priority or move a target between `backlog`, `paused`, and `dismissed`, or release a claimed target back to the backlog. Free.
- `set_campaign_state`: end an active/failed campaign (retiring unstarted backlog while running rounds continue to day 28) or reopen an ended campaign. Supports `preview: true`. Free.
- `delete_campaign`: permanently delete a campaign that never did any work or charged any credits. Two-step preview -> `confirm: true` flow. Free.

### Agent Drafting, Content Assets, Experience Library, Review & Publishing
- `list_content_assets`: list project content documents (AEO briefs, drafts, approved revisions, and live pages) with stage, keyword, linked URL, version, and campaign references. Free.
- `write_article_draft`: trigger full AI article drafting (or live-page refresh) on an accepted content document using project context, Experience Library cards, and SERP research, followed by an automatic AI pre-review self-check. Spends unified integer credits (500 credits per full article); confirm credit spend first.
- `get_ai_review` and `run_ai_review`: read or run Rivelant's AI pre-review (facts, writing rules, SEO, brief coverage, cannibalization, and quoted improvement notes) on a document or revision. Uses no extra credits.
- `list_experience_cards` and `add_experience_note`: list first-hand brand evidence cards in the Experience Library or add a new owner/customer note that AI splits into tagged evidence cards for future drafts. Uses no user credits.
- `claim_campaign_target`: claim a blog target to write directly (taking it over from Autopilot if needed) and obtain its `documentId`. Free (0 credits).
- `get_campaign_target_draft`: read the target's current draft title, excerpt, markdown body, `version`, `revisionId`, unanswered `[[ask:]]` questions, and latest AI review. Free.
- `save_campaign_target_draft`: save the full updated `title`, `excerpt`, and markdown `content` with optimistic locking (`version`). Free (0 credits).
- `submit_campaign_target_for_review`: run Rivelant's deterministic rule checks and AI review (facts, writing rules, SEO, brief, competing pages) and wait up to ~50s for the `pass`, `attention`, or `blocked` verdict. Free (0 credits).
- `suggest_campaign_target_titles`: for CTR/title targets, inspect impressions/CTR vs. position benchmark and get 3 candidate title + meta description options. Free (0 credits).
- `publish_campaign_target`: publish an approved article or title update to the connected website. Changes the live site: ALWAYS call first without `version`/`revisionId` (or without `title`/`description`) for a preview, show the preview to the user, and only send the confirming call on their explicit yes.
- `decide_campaign_target`: make the day-28 call (`keep`, `again`, or `rollback`) on a measured round, or override an Autopilot decision. `rollback` changes the live site and requires preview -> `confirm: true`; `again` on an Autopilot round spends credits when handed back to Autopilot, so confirm first.

## Workflows

### 1. Audit and configure Autopilot

1. Call `get_autopilot` and `get_workbench`.
2. Summarize current state in 3–5 bullets: enabled/disabled, pace, monthly credit/spend cap and usage, publishing levels (`newArticle`, `meta`, `refreshAi`), and pending items.
3. For any change requested by the user, call `set_autopilot` without `confirm` first when it turns Autopilot on, increases autonomy, or raises/removes a cap. Show the exact diff and wait for explicit approval before calling with `confirm: true`.

### 2. Launch or manage campaigns

1. Call `list_campaigns` to avoid duplicates.
2. **Quick wins (Search Console)**: confirm Search Console is connected, warn if this is the first campaign and would turn Autopilot on, then call `create_quick_win_campaign`.
3. **Keyword campaign**: pick vetted target queries from Search Console or AEO Demand Map intents, call `create_keyword_campaign` without `confirm`, show which targets will be created vs. skipped, and confirm with `confirm: true`.
4. **Prioritize & queue**: inspect the board with `get_campaign`. Use `update_campaign_target` to prioritize, pause, or dismiss targets. When handing targets to Autopilot, preview with `queue_campaign_targets` (without `confirm`), state the unified credit cost (**500 credits per full article** + weekly rank checks), and confirm only after explicit approval.
5. **Lifecycle cleanup**: use `set_campaign_state` (`preview: true` first) to end/reopen campaigns, or `delete_campaign` (preview -> `confirm: true`) only for untouched campaigns that never spent credits.

### 3. Write, review, and publish a target directly (0 credits)

1. Read `get_campaign_target` (`details: true` when competitor/SERP context helps) and `get_project_context` (`writing_preferences` + `positioning`).
2. **For an article target**:
   - Call `claim_campaign_target` to take ownership and get `documentId`.
   - Call `get_campaign_target_draft` to inspect existing draft, `version`, and any `[[ask:ask-N]]` questions.
   - Ask the user for any missing factual details — never invent claims and never insert your own `[[ask: ...]]` placeholders (publishing rejects unresolved markers).
   - Write a grounded, well-structured markdown draft and save with `save_campaign_target_draft` using the latest `version`.
   - Call `submit_campaign_target_for_review`. If the verdict is `attention` or `blocked`, fix the cited issues, save again, and re-submit.
   - When ready to publish, call `publish_campaign_target` without `version`/`revisionId` to get a preview, show destination URL + verdict to the user, and send the confirming call with the preview's `version` and `revisionId` only after their yes.
3. **For a title / CTR target**:
   - Call `suggest_campaign_target_titles`, present the 3 candidates with current CTR vs. position context, let the user pick or refine, preview with `publish_campaign_target`, and publish only after their yes.

### 4. Day-28 outcome calls and inbox triage

1. Inspect `dueResult` and `roundId` via `get_campaign_target`.
2. Explain whether the round won or lost and what `keep`, `again`, and `rollback` do.
3. For `rollback`, preview first with `decide_campaign_target` (no `confirm`), show what will be reverted or unpublished, and confirm with `confirm: true` only after user approval.
4. For items the owner wants to handle later, use `defer_inbox_item` with the inbox `key`.

## Guardrails

- **Preview every live or high-impact write.** Never skip the preview step on `set_autopilot`, `create_keyword_campaign`, `queue_campaign_targets`, `publish_campaign_target`, `decide_campaign_target` (`rollback`), `decide_autopilot_item` (draft/title/links), or `delete_campaign`.
- **One decision at a time.** Never bulk-publish articles or silently enable autonomous publishing.
- **No fabricated facts or placeholders.** Never write `[[ask: ...]]` markers into `save_campaign_target_draft`; ask the user directly for missing product/pricing/case-study facts.
- **Respect CMS scope limits.** Rivelant publishes blog pages in writable connected locales only (`OUT_OF_SCOPE` and `LOCALE_NOT_WRITABLE` are intentional guardrails — report them clearly and share the app `url`).
- **Report real status.** If `publish_campaign_target` returns `pending` or `blocked`, state clearly that it is not live yet and how to check (`get_campaign_target`) or fix it in the app.
- **No upgrade pitches.** If an Autopilot tool requires Growth or Agency, explain the plan requirement neutrally without pushing checkout.
