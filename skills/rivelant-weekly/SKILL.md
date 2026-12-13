---
name: rivelant-weekly
description: "Go through the owner's week in Rivelant: everything waiting for their decision, one row at a time, each change previewed and made only on their yes. Use for a weekly or Monday check-in, or when asked what needs them in Rivelant, to clear the inbox or the Needs-you list."
---

# Rivelant Weekly

## Goal

Clear the owner's "Needs you" list with them, one row at a time. It is the same list the app's dashboard and the Monday email show: articles to publish, day-28 calls, Autopilot's drafts and proposals, a topic map to confirm, a broken connection. Every row is a decision only the owner makes. Say in a line what the row is and what each choice does, preview the change, and act only on the user's yes.

This is a check-in, not research. When the user wants an audit, new research, or deeper configuration, hand off to that workflow skill (`seo-audit`, `keyword-research`, `autopilot-campaign`, `topic-map`, or `aeo-demand-map`) instead of doing it inline.

## Project context

The project-context tools are free and shared with the app and other agents.

1. This skill requires no section. Call `get_project_context` when a decision turns on the business: whether an article fits, or how a reply should sound.
2. The walk itself spends no credits: `get_workbench` and the decision tools read and change stored work. A row whose action can start paid work says so below; name the spend and wait for the user's yes.
3. On finish, write back what is durable with `update_project_context`: anything the user said about the business, goal or positioning.

## Rivelant MCP tools

- `list_projects`: the `projectId`. With more than one project, ask which.
- `get_workbench(projectId)`: `nextStep` (the first row, or what to do once nothing waits) and `inbox` (every row waiting, most urgent first, each with its `kind`, `key`, `marketId` where it has one, and `url`), plus `setup`, `autopilot` and `campaigns`. Free. With `marketId`, one market's rows.
- `get_campaign_target`: a target's article, AI review verdict, open questions and current round (the `roundId` a day-28 call needs).
- `publish_campaign_target`: publishes an article or a new title to the live site.
- `decide_campaign_target`: the day-28 call: `keep`, `again` or `rollback`.
- `get_autopilot`: inspect Autopilot's current pace, monthly spend cap, and publishing rules when explaining what an approval will do. Free.
- `decide_autopilot_item`: the owner's call on an item Autopilot waits on.
- `confirm_topic_map(projectId, marketId)`: confirms one market's draft topic clusters; their gaps become the topic campaign's work.
- `get_topic_map` and `update_topic_map`: read the topic map, and change it as the owner does in the app (add, remove or restore a topic, give a keyword its own page, lock a page, set the pillar).
- `defer_inbox_item(projectId, key)`: "next week". The row leaves the list until the next Monday email, then comes back on its own.
- `get_search_console_performance`, `get_google_analytics_organic_overview`, and `get_search_opportunities`: free, read-only first-party checks when an inbox row flags a traffic drop (`traffic_drop` / `losing`) or when the owner asks how organic traffic moved this week.

Each row's `url` is where the owner acts in the app. When a row has no tool here, or a tool above is not in your tool list, give the user that link.

## Workflow

### 1. Read the week

1. `list_projects`, then `get_workbench`.
2. Open with one line: how many rows wait and what `nextStep` is. An empty `inbox` means nothing waits: say so, give `nextStep`, and stop.
3. Don't read out the whole list. Start at the first row.

### 2. One row at a time

For each row, in the inbox's order:

1. Say what it is in one line, with the numbers the row carries (clicks, day, rating).
2. Give the choices it allows and what each one does.
3. Preview, show the preview, and wait for the user's yes before the confirming call (see Guardrails).
4. Report what happened in one line, then go to the next row.

| Row | The owner's call | How |
| --- | --- | --- |
| `target`, action `review` or `publish` | Publish the article or title | `get_campaign_target` for the verdict and open questions, then `publish_campaign_target`: without `version`/`revisionId` for the preview, then with what the preview returned. Changes to the draft: the `url` |
| `target`, action `outcome` | Day 28: keep, run another round, or roll back | `get_campaign_target` for `dueResult` and `roundId`, then `decide_campaign_target`. `again` on a round Autopilot wrote hands it back to Autopilot, which spends credits: say so before the yes |
| `target`, action `approve` | Let Autopilot write the proposal | `decide_autopilot_item` with the row's `proposalItemId`, `approve`. No preview: it hands the work to Autopilot at once, which spends credits (up to its monthly cap, if one is set). Say so and wait for the yes |
| `target`, action `fix` | The website refused it | the `url`; `publicationError` says why |
| `autopilot` | Approve or reject a draft, title, links or proposal; acknowledge a rollback | `decide_autopilot_item` with the row's `itemId`: `approve` or `reject`, or `acknowledge` when its `action` is `acknowledge`. `approve` on a draft, title or links previews first; on a proposal it starts Autopilot's paid writing at once, as above |
| `topic_map` | Confirm the drafted topic map, changed first if the user wants | `get_topic_map` to show the drafts; changes the user asks for with `update_topic_map`; then `confirm_topic_map` with the market's `marketId`, one call per market |
| `problem` `no_campaign` | Start the first campaign | what the row's line in `get_workbench` names: `create_quick_win_campaign`, or the `url` for a local campaign. The first campaign can switch Autopilot on, which spends credits: the user agrees first |
| `setup`, or another `problem` | Finish setup or fix a connection | the tools the `setup` item names, else the `url`. An item marked "(uses credits)" (`credits: true`): say what it spends and wait for the yes before its first tool; `research_project_website` charges on the call, with no preview. Google and CMS sign-ins happen in the app: never attempt them |
| `review_reply` | Post the reply drafted to a low-rated review | show the review and the draft, then the `url` |
| `losing`, `topic_gap`, `merge_worse`, `ai_questions`, `site_health`, `measure_units` | Decided on its own page | the `url` |

### 3. Not this week

When the user wants to leave a row for now: `defer_inbox_item` with its `key`; it is put off at once and comes back on its own after the next Monday email. Without that tool, say the row stays in the list.

### 4. Wrap up

1. Read `get_workbench` again: acting on a row can bring the next one.
2. One line each: what was done, what was deferred, what is left for the app (with its link).
3. Optional `setup` items are not part of the week: leave them to `seo-project-setup` unless the user asks.

## Guardrails

- Every write previews first. Call it without `confirm` (or without `version`/`revisionId`), show the user what it will do, and send the confirming call only after their yes. A call that acts without a preview (`keep`, `again`, `reject`, `acknowledge`, `approve` on a proposal, a paid setup tool): say what it does, and what it spends, and wait for the yes before calling.
- One row, one decision. Never approve, confirm or publish rows in bulk, and never on the user's behalf.
- No upgrade or purchase prompts. A row about the plan's limits (`measure_units`) is the owner's choice of what to let go, in the app.
- Report what the tool returned. A publish that comes back `pending` or `blocked` is not live: say so.
