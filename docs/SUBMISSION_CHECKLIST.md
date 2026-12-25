# External Directory Submission Checklist

> **HOLD GATE**: Do **not** submit to external official directories until Cloudflare Zero Trust Access bypasses the public MCP & OAuth endpoints below on `https://app.rivelant.com`.

## 0. Production Pre-Flight Gate (Required First)

Confirm that unauthenticated external reviewers and automated validators can reach MCP discovery, OAuth metadata, and public plans without a Cloudflare Access `401` block:

```sh
# 1. OAuth Protected Resource Metadata (RFC 9728) — must return HTTP 200 JSON
curl -i https://app.rivelant.com/.well-known/oauth-protected-resource

# 2. OAuth Authorization Server Metadata (RFC 8414) — must return HTTP 200 JSON
curl -i https://app.rivelant.com/.well-known/oauth-authorization-server

# 3. Streamable HTTP MCP endpoint — unauthenticated POST must return MCP OAuth WWW-Authenticate challenge (NOT Cloudflare Access HTML/401)
curl -i -X POST https://app.rivelant.com/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"preflight","version":"1.0.0"}}}'

# 4. Public plans catalog — must return HTTP 200 JSON
curl -i https://app.rivelant.com/api/plans
```

Verify a clean OAuth login + `whoami` + `list_projects` round-trip from an external machine outside Zero Trust before submitting.

---

## 1. Official MCP Registry (`registry.modelcontextprotocol.io`)

Publishes `com.rivelant/rivelant` (feeding VS Code / GitHub Copilot, Windsurf, Zed, OpenCode, and downstream registries).

- **Manifest**: `server.json` (schema `2025-12-11`, version `1.1.0`, remote `streamable-http` -> `https://app.rivelant.com/mcp`)
- **Namespace verification**: DNS TXT or HTTPS well-known proof for `rivelant.com` (reverse DNS `com.rivelant`)

```sh
# Install mcp-publisher CLI (macOS / Linux)
brew install mcp-publisher

# Clone the clean public repo at release tag v1.1.0
git clone --branch v1.1.0 https://github.com/Rivelant/plugins.git /tmp/rivelant-mcp-publish
cd /tmp/rivelant-mcp-publish

# Authenticate namespace com.rivelant (DNS or HTTP challenge on rivelant.com)
mcp-publisher login dns --domain=rivelant.com

# Validate and publish server.json
mcp-publisher publish
```

---

## 2. Claude Code Official Plugins Directory (`anthropics/claude-plugins-official`)

- **Source repo**: `https://github.com/Rivelant/plugins` (tag `v1.1.0`)
- **Plugin path**: `plugins/rivelant`
- **Manifests**:
  - `.claude-plugin/marketplace.json`
  - `plugins/rivelant/.claude-plugin/plugin.json`
  - `plugins/rivelant/.mcp.json`
- **Smoke test before PR**:
  ```sh
  /plugin marketplace add Rivelant/plugins
  /plugin install rivelant@rivelant
  ```
- **Prefilled description**:
  > Ground your AI assistant in live SEO and AI search visibility (AEO) data: keyword and competitor research, backlinks, site audits, Search Console and GA4, AEO Demand Maps, Topic Maps, and Autopilot campaigns. Starts with a one-time 600-credit signup trial and unified integer Credits.
- **Reviewer notes**:
  - Ships 16 guided SEO/AEO workflow skills and connects to the hosted Streamable HTTP MCP server at `https://app.rivelant.com/mcp` (full official Rivelant MCP tool surface; machine-readable catalog in `plugins/rivelant/mcp-tools.json`).
  - Authenticates via standard MCP OAuth; new accounts receive a one-time 600-credit signup trial (provide reviewer test account credentials securely in the submission form).

---

## 3. Cursor Plugin Marketplace

- **Repository URL**: `https://github.com/Rivelant/plugins`
- **Marketplace manifest**: `.cursor-plugin/marketplace.json`
- **Plugin manifest**: `plugins/rivelant/.cursor-plugin/plugin.json`
- **Logo**: `https://rivelant.com/rivelant-mark.png`
- **Keywords**: `seo, aeo, geo, ai-visibility, ai-search, autopilot, mcp, keyword-research, competitor-research, serp, site-audit, backlinks, search-console, google-analytics, rank-tracking, topic-map, local-seo`
- **Prefilled description**:
  > Research keywords and competitors, audit sites, track rankings and AI search visibility (AEO), manage Topic Maps and Autopilot campaigns, and use connected Search Console and GA4 data. Starts with a one-time 600-credit signup trial and unified integer Credits.
- **Verification**:
  - Confirm OAuth prompt launches cleanly on first MCP tool call (`whoami` / `list_projects`).
  - Confirm all 16 skills load from `plugins/rivelant/skills/`.

---

## 4. OpenAI Codex / ChatGPT Plugin Directory

- **Repository URL**: `https://github.com/Rivelant/plugins`
- **Marketplace manifest**: `.agents/plugins/marketplace.json`
- **Plugin manifest**: `plugins/rivelant/.codex-plugin/plugin.json`
- **Display name**: `Rivelant`
- **Short description**: `SEO and AI search visibility (AEO) made simple.`
- **Category**: `Productivity`
- **Privacy Policy**: `https://rivelant.com/privacy`
- **Terms of Service**: `https://rivelant.com/terms-and-conditions`
- **Support**: `support@rivelant.com`
- **Starter prompts**:
  - Research keywords for my website and shortlist the best opportunities.
  - Audit my website and tell me what to fix first.
  - Map buyer personas, scenarios, and AI search intents in my AEO Demand Map.
  - Run an AI visibility audit to see why AI recommends competitors instead of us.
  - Review my Autopilot campaigns, Topic Map drafts, and what needs me this week.
  - Which pages are close to ranking in Search Console and converting in GA4?

---

## 5. Gemini CLI Extensions & Agent Skills (`skills.sh`)

No central gatekeeper required — verify immediately once public repo is live:

```sh
# Gemini CLI / Antigravity extension install
gemini extensions install https://github.com/Rivelant/plugins

# skills.sh / Agent Skills CLI install
npx skills add Rivelant/plugins
```
