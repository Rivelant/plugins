---
name: topic-map
description: Inspect, draw, edit, lock, and confirm your project's Topic Authority Map clusters and pillar pages so Rivelant Autopilot and campaigns target the right content gaps without cannibalization.
---

# Rivelant Topic Authority Map

## Goal

Organize a website's search demand into a clean **Topic Authority Map** — clusters of related keywords, each anchored to one pillar page (`hubUrl`) and mapped to existing or planned spoke pages — and confirm draft clusters so Rivelant turns open gaps into campaign work.

All Topic Map tools are **free (0 credits)**. For raw keyword discovery before clustering, use `keyword-research`; for one-off spreadsheet/HTML clustering reports without modifying the project's live Topic Map, use `keyword-clustering`; for executing targets once clusters are confirmed, use `autopilot-campaign`.

## Project context

The project-context tools are free and shared with the app and other agents.

1. Resolve the project with `list_projects` (note `markets` if the site serves multiple languages — each language shares one Topic Map) and read `get_project_context`.
2. Ground cluster structure in `business_overview`, `current_goal`, `positioning`, and saved `keyPages` (especially existing hubs and money pages).
3. On finish, write back any newly designated pillar/hub pages to project context via `update_project_context` (`addKeyPages`).

## Rivelant MCP tools

- `get_topic_map`: read the project's confirmed and draft clusters (optionally filtered by `marketId`), including each cluster's main keywords, variants, assigned pages, locked pages, Search Console position, monthly volume, pillar page (`hubUrl`), removed cluster names, and latest draw status (`drawing`, `done`, or `failed`). Free.
- `draw_topic_map`: ask Rivelant AI to redraw draft clusters from saved keywords, campaign keywords, Search Console queries, and site pages. Preserves confirmed clusters, owner-edited drafts, and removed cluster exclusions. Runs in the background (~3 minutes). Supports `preview: true` to see which drafts would be replaced. Free.
- `update_topic_map`: edit the Topic Map one action at a time (matching the app UI) and return the updated map. Supported actions:
  - Cluster structure: `add_cluster`, `rename_cluster`, `merge_clusters` (irreversible — preview -> `confirm: true`), `remove_cluster` (confirmed clusters require preview -> `confirm: true`), `restore_cluster`, `confirm_cluster` (preview -> `confirm: true`).
  - Keywords & pages: `add_keyword`, `remove_keyword`, `move_keyword`, `split_keyword` (give a main keyword its own page), `add_page`, `remove_page`.
  - Pillar & governance: `set_pillar` (assign an existing page or a planned main keyword as the cluster pillar), `lock_page` / `unlock_page` (Autopilot only proposes changes to locked pages and never moves or removes their keyword).
  Free.
- `confirm_topic_map`: confirm all draft clusters for one market (`marketId`) so their baselines are captured and open gaps feed the topic campaign for Autopilot. Cannot be undone: always call once without `confirm` to preview the drafts and gap count, then call with `confirm: true` only after explicit user approval. Free.

## Workflow

### 1. Inspect the current Topic Map

1. Call `get_topic_map` (passing `marketId` when working on a specific locale).
2. Summarize the state concisely:
   - Confirmed clusters vs. draft clusters (and gap counts)
   - Latest draw status (if `drawing`, tell the user to check back in a couple of minutes — drafts cannot be edited or confirmed while drawing)
   - Any obvious overlaps, missing pillars (`hubUrl`), or unprotected money pages that should be locked.

### 2. Draw or refresh draft clusters (if needed)

1. If the map has no drafts or the user added many new saved keywords / Search Console data, run `draw_topic_map` with `preview: true` first to see which unedited drafts will be refreshed.
2. Confirm with the user, then call `draw_topic_map` (it returns immediately while drawing runs in ~3 minutes). Poll `get_topic_map` when ready.

### 3. Curate clusters, pillars, and page locks

Work through structural fixes with the user before confirming drafts:

- **Merge overlapping clusters**: if two clusters target the same topic/intent, preview `update_topic_map` with `action: "merge_clusters"` (without `confirm`), explain what merges into `toClusterId`, and confirm only after their yes.
- **Eliminate cannibalization**: use `move_keyword` to relocate misplaced terms, or `split_keyword` when a high-value keyword genuinely needs its own standalone page instead of sharing one.
- **Set pillar pages**: use `set_pillar` so every cluster has one clear hub page (existing `pageUrl` or planned `keyword`).
- **Protect sensitive pages**: use `lock_page` on high-converting product, pricing, or founder-written pages so Autopilot will only propose changes rather than editing or moving them. Use `unlock_page` when the owner wants Autopilot to manage them freely again.
- **Prune off-strategy themes**: use `remove_cluster` (confirmed clusters preview first) or `remove_keyword` so future draws never re-suggest irrelevant topics; use `restore_cluster` if removed by mistake.
- **Add custom clusters**: use `add_cluster` (`name`, `keywords`, optional `marketId`) when the owner wants an immediately confirmed cluster for a strategic theme.

### 4. Confirm drafts into active campaign gaps

1. To confirm a single draft cluster, call `update_topic_map` with `action: "confirm_cluster"` without `confirm` first, show its pages and gaps, and re-call with `confirm: true` after approval.
2. To confirm all drafts for a market at once, call `confirm_topic_map` without `confirm` first, review the previewed clusters and gap counts with the user, and send `confirm: true` only on explicit approval.
3. Once confirmed, offer to hand off to `autopilot-campaign` to review or queue the generated topic campaign targets.

## What to return

- For interactive map editing, return a compact summary table: Cluster | Status (confirmed/draft) | Pillar (`hubUrl`) | Keywords | Locked pages | Open gaps.
- When the user asks for a shareable Topic Authority strategy document, deliver through `seo-report` (`skill: "topic-map"`):
  1. **Map overview**: confirmed vs. draft clusters, total gaps, and key structural decisions.
  2. **Topic clusters**: table of Cluster | Pillar page | Keywords | Existing pages | Gaps | Status.
  3. **Governance and locks**: locked pages, merged/removed themes, and cannibalization fixes applied.
  4. **What to do next**: which drafts to confirm and which priority gaps to queue in `autopilot-campaign`.
  5. **How this report was made**: fixed skill line ("Rivelant Topic Authority Map skill"), market, and draw timestamp.

## Guardrails

- **Always preview irreversible changes**: `confirm_topic_map`, `confirm_cluster`, `merge_clusters`, and `remove_cluster` on a confirmed cluster MUST run without `confirm` first and wait for explicit user approval.
- **Never edit or confirm while drawing**: if `get_topic_map` reports `drawing`, wait for the draw to finish before mutating drafts.
- **One cluster per market language**: remember that `move_keyword` and `merge_clusters` operate within the same market map.
- **No fabricated volumes or positions**: report only the Search Console positions and volumes returned by `get_topic_map` (write `unknown` if missing).
