import fs from 'node:fs';
import path from 'node:path';
import { parseYaml, YamlParseError } from './yaml.mjs';

const BINARY_EXTENSIONS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.webp',
  '.ico',
  '.svg',
  '.woff',
  '.woff2',
  '.ttf',
  '.eot',
  '.pdf',
  '.zip',
  '.gz',
  '.tar',
]);

const DOC_AND_MANIFEST_EXTENSIONS = new Set(['.md', '.json', '.yml', '.yaml', '.txt']);

const IGNORED_DIRS = new Set(['.git', 'node_modules']);

const ALLOWED_PUBLIC_EMAILS = new Set(['support@rivelant.com']);

const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const KEBAB_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// ---------------------------------------------------------------------------
// Gate 1: No Hardcoded MCP Tool Counts
// ---------------------------------------------------------------------------

export const TOOL_COUNT_RULES = [
  {
    ruleId: 'MCP_TOOL_COUNT_EN',
    regex:
      /\b\d+\+?\s*(?:(?:official|rivelant|hosted|built-in|available|included|always-on|registered|live|core|local\s+seo|feature-gated|specialized|dedicated|seo|aeo|mcp)\s+){0,4}tools?\b/i,
    message:
      'Hardcoded MCP tool count phrase detected. Reference the hosted MCP tool surface or plugins/rivelant/mcp-tools.json dynamically instead.',
  },
  {
    ruleId: 'MCP_TOOL_COUNT_HYPHEN',
    regex: /\b\d+\+?-(?:(?:official|rivelant|mcp|seo|aeo)-){0,2}tools?\b/i,
    message:
      'Hardcoded hyphenated MCP tool count detected (e.g. "128-tool"). Remove static tool counts.',
  },
  {
    ruleId: 'MCP_TOOL_COUNT_APPROX',
    regex: /\b(?:over|more\s+than|nearly|almost|up\s+to)\s+\d+\+?\s*(?:(?:official|rivelant|hosted|mcp)\s+){0,3}tools?\b/i,
    message:
      'Approximate hardcoded MCP tool count phrase detected. Do not hardcode tool counts.',
  },
  {
    ruleId: 'MCP_TOOL_COUNT_SPLIT',
    regex: /\b\d+\s+always-on\b/i,
    message:
      'Hardcoded always-on MCP tool split count detected. Remove static counts.',
  },
  {
    ruleId: 'MCP_TOOL_COUNT_ZH',
    regex:
      /(?:\d+\+?\s*个\s*(?:官方\s*|内置\s*|可用\s*|核心\s*|本地\s*SEO\s*)?(?:Rivelant\s*)?(?:MCP\s*)?工具|(?:共|内置|包含|提供|拥有)\s*\d+\+?\s*个?\s*(?:官方\s*)?(?:MCP\s*)?工具)/i,
    message:
      'Hardcoded Chinese MCP tool count detected (e.g. "128 个工具"). Remove static tool counts.',
  },
];

// ---------------------------------------------------------------------------
// Gate 2: Brand & Pure-AEO Copy Redline
// ---------------------------------------------------------------------------

export const COPY_REDLINE_RULES = [
  {
    ruleId: 'COPY_REDLINE_PAID_FROM_DAY_1',
    regex: /\bpaid\s+from\s+day\s*(?:1|one)\b/i,
    message: 'Retired positioning phrase "Paid from Day 1" is prohibited.',
  },
  {
    ruleId: 'COPY_REDLINE_PURE_AEO',
    regex: /(?:\b100%\s+)?\bpure[\s-]aeo\b/i,
    message: 'Retired internal/brand-violating phrase "Pure-AEO" / "100% Pure-AEO" is prohibited.',
  },
  {
    ruleId: 'COPY_REDLINE_CLAUDE_TAX',
    regex: /(?:\$0\s+)?\bclaude\s+tax\b/i,
    message: 'Retired phrase "$0 Claude tax" / "Claude tax" is prohibited.',
  },
  {
    ruleId: 'COPY_REDLINE_ADDON_TAX',
    regex: /\badd[\s-]on\s+tax\b/i,
    message: 'Retired phrase "add-on tax" is prohibited.',
  },
  {
    ruleId: 'COPY_REDLINE_SEAT_TAX',
    regex: /\bseat\s+tax\b/i,
    message: 'Retired phrase "seat tax" is prohibited.',
  },
  {
    ruleId: 'COPY_REDLINE_TRIAL_TRAP',
    regex: /\btrial\s+trap\b/i,
    message: 'Retired phrase "trial trap" is prohibited.',
  },
  {
    ruleId: 'COPY_REDLINE_FOUNDING_20',
    regex: /\bfounding\s+20\b/i,
    message: 'Retired campaign phrase "Founding 20" is prohibited.',
  },
  {
    ruleId: 'COPY_REDLINE_FREE_CREDITS',
    regex: /\b(?:600\s+free\s+credits|free\s+600\s+credits)\b/i,
    message:
      'Prohibited phrase "600 free credits". Describe Starter, Growth, and Agency plans with unified integer Credits instead.',
  },
  {
    ruleId: 'COPY_REDLINE_SIGNUP_TRIAL',
    regex: /\b(?:one[\s-]time\s+)?600[\s-]credit(?:\s+signup)?\s+trial\b|\bsignup\s+trial\b/i,
    message:
      'Retired signup trial copy ("600-credit signup trial" / "signup trial") is prohibited. Describe Starter, Growth, and Agency plans with unified integer Credits instead.',
  },
  {
    ruleId: 'COPY_REDLINE_START_FREE',
    regex: /\bstart\s+free\b/i,
    message: 'Prohibited CTA/copy phrase "Start free".',
  },
  {
    ruleId: 'COPY_REDLINE_HONEST_REALITY',
    regex: /\bhonest\s+engineering\s+reality\s*:/i,
    message: 'Retired internal disclaimer "Honest engineering reality:" is prohibited.',
  },
  {
    ruleId: 'COPY_REDLINE_COMING_SOON',
    regex: /\bcoming[\s_-]+soon\b/i,
    message: '"Coming soon" copy or dead placeholder link is prohibited.',
  },
];

// ---------------------------------------------------------------------------
// Gate 3D: Zero-Secret Integrity Rules
// ---------------------------------------------------------------------------

export const SECRET_RULES = [
  {
    ruleId: 'SECRET_OPENAI_KEY',
    regex: /\bsk-(?:proj-|live-|test-)?[A-Za-z0-9_-]{16,}\b/,
    message: 'Possible API key ("sk-...") detected.',
  },
  {
    ruleId: 'SECRET_GITHUB_TOKEN',
    regex: /\b(?:(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{16,}|github_pat_[A-Za-z0-9_]{20,})\b/,
    message: 'Possible GitHub personal access token detected.',
  },
  {
    ruleId: 'SECRET_BEARER_TOKEN',
    regex: /\bBearer\s+[A-Za-z0-9._~+/=-]{6,}\b/,
    message: 'Hardcoded "Bearer <token>" credential detected.',
  },
  {
    ruleId: 'SECRET_PRIVATE_KEY',
    regex: /-----BEGIN\s+(?:[A-Z0-9]+\s+)?PRIVATE\s+KEY-----/,
    message: 'Private key material detected.',
  },
  {
    ruleId: 'SECRET_AWS_KEY',
    regex: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/,
    message: 'Possible AWS access key ID detected.',
  },
  {
    ruleId: 'SECRET_HARDCODED_PASSWORD',
    regex:
      /\b(?:password|passwd|pwd|api_secret|client_secret|access_token)\s*[:=]\s*["']?[A-Za-z0-9!@#%^&*()_+\-=[\]{};:,.?/~]{4,}["']?/i,
    message: 'Possible hardcoded password or secret assignment detected.',
  },
];

const EMAIL_RE = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;

// ---------------------------------------------------------------------------
// Gate 3E: Deleted Legacy SEO & Local MCP Tools / Retired Skills
// ---------------------------------------------------------------------------

export const DELETED_LEGACY_MCP_TOOLS = Object.freeze([
  // 13 removed legacy SEO Research / Keywords / Domain / Backlinks tools
  'list_saved_keywords',
  'remove_saved_keywords',
  'research_keywords',
  'save_keywords',
  'get_domain_overview',
  'get_domain_keyword_suggestions',
  'get_backlinks_overview',
  'get_backlinks_profile',
  'get_serp_results',
  'search_serp_locations',
  'get_ranked_keywords',
  'find_serp_competitors',
  'get_keyword_metrics',
  // 7 removed legacy Rank Tracking tools
  'create_rank_tracker',
  'get_rank_tracker',
  'add_rank_tracking_keywords',
  'remove_rank_tracking_keywords',
  'pin_rank_tracking_keywords',
  'estimate_rank_tracker_cost',
  'run_rank_tracker',
  // 4 removed legacy Topic Authority Map tools
  'get_topic_map',
  'draw_topic_map',
  'confirm_topic_map',
  'update_topic_map',
  // 9 removed Local SEO tools
  'search_local_businesses',
  'get_local_serp_results',
  'get_google_business_questions',
  'get_business_profile',
  'get_business_reviews',
  'get_business_updates',
  'list_business_categories',
  'get_local_rank_grid',
  'add_local_store',
]);

export const RETIRED_LEGACY_SKILLS = Object.freeze([
  'competitive-landscape',
  'competitor-analysis',
  'keyword-clustering',
  'keyword-research',
  'link-prospecting',
  'local-seo',
  'topic-map',
]);

const DELETED_LEGACY_MCP_TOOL_SET = new Set(DELETED_LEGACY_MCP_TOOLS);
const RETIRED_LEGACY_SKILL_SET = new Set(RETIRED_LEGACY_SKILLS);
const DELETED_LEGACY_MCP_TOOL_RE = new RegExp(
  `(?<![A-Za-z0-9_])(?:${DELETED_LEGACY_MCP_TOOLS.join('|')})(?![A-Za-z0-9_])`,
  'g',
);

// ---------------------------------------------------------------------------
// File Walking & Helpers
// ---------------------------------------------------------------------------

function walkFiles(rootDir) {
  const results = [];
  function visit(currentDir) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (IGNORED_DIRS.has(entry.name)) {
          continue;
        }
        visit(path.join(currentDir, entry.name));
      } else if (entry.isFile()) {
        const absPath = path.join(currentDir, entry.name);
        const relPath = path.relative(rootDir, absPath).split(path.sep).join('/');
        results.push({ absPath, relPath, ext: path.extname(entry.name).toLowerCase() });
      }
    }
  }
  visit(rootDir);
  return results;
}

function isBinaryFile(file) {
  return BINARY_EXTENSIONS.has(file.ext);
}

function isDocOrManifestFile(file) {
  return DOC_AND_MANIFEST_EXTENSIONS.has(file.ext);
}

function isMcpToolsCatalog(relPath) {
  return relPath === 'plugins/rivelant/mcp-tools.json' || relPath.endsWith('/mcp-tools.json');
}

function collectJsonStrings(value, out = []) {
  if (typeof value === 'string') {
    out.push(value);
  } else if (Array.isArray(value)) {
    for (const item of value) {
      collectJsonStrings(item, out);
    }
  } else if (value && typeof value === 'object') {
    for (const v of Object.values(value)) {
      collectJsonStrings(v, out);
    }
  }
  return out;
}

function findLineNumber(text, needle) {
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    if (lines[i].includes(needle)) {
      return i + 1;
    }
  }
  return 1;
}

function checkMarkdownToolCountTables(relPath, text, violations) {
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length - 2; i += 1) {
    const header = lines[i].trim();
    const divider = lines[i + 1].trim();
    if (!header.startsWith('|') || !divider.startsWith('|')) {
      continue;
    }
    if (!/^\|(?:\s*:?-+:?\s*\|)+$/.test(divider)) {
      continue;
    }
    const headerCells = header
      .slice(1, header.endsWith('|') ? -1 : undefined)
      .split('|')
      .map((c) => c.trim().toLowerCase());
    const toolsColIdx = headerCells.findIndex(
      (c) => c === 'tools' || c === 'tool count' || c === 'mcp tools' || c === '工具数',
    );
    if (toolsColIdx === -1) {
      continue;
    }
    for (let r = i + 2; r < lines.length; r += 1) {
      const row = lines[r].trim();
      if (!row.startsWith('|')) {
        break;
      }
      const rowCells = row
        .slice(1, row.endsWith('|') ? -1 : undefined)
        .split('|')
        .map((c) => c.trim());
      const cell = rowCells[toolsColIdx] ?? '';
      if (/^\d+\+?$/.test(cell)) {
        violations.push({
          gate: 'no-hardcoded-mcp-tool-counts',
          ruleId: 'MCP_TOOL_COUNT_TABLE',
          file: relPath,
          line: r + 1,
          match: row,
          message:
            'Hardcoded MCP tool count table row detected. Avoid static numeric tool counts in markdown tables.',
        });
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Gate 1 Implementation
// ---------------------------------------------------------------------------

function matchAllRule(line, rule) {
  const flags = rule.regex.flags.includes('g') ? rule.regex.flags : `${rule.regex.flags}g`;
  const re = new RegExp(rule.regex.source, flags);
  return [...line.matchAll(re)];
}

export function runNoHardcodedToolCountsGate(rootDir) {
  const violations = [];
  const files = walkFiles(rootDir).filter(isDocOrManifestFile);

  for (const file of files) {
    const text = fs.readFileSync(file.absPath, 'utf8');

    // For machine-readable mcp-tools.json catalog, scan all string values for
    // marketing tool-count phrases while allowing structured numeric schema fields.
    if (isMcpToolsCatalog(file.relPath)) {
      try {
        const parsed = JSON.parse(text);
        const strings = collectJsonStrings(parsed);
        for (const str of strings) {
          for (const rule of TOOL_COUNT_RULES) {
            for (const m of matchAllRule(str, rule)) {
              violations.push({
                gate: 'no-hardcoded-mcp-tool-counts',
                ruleId: rule.ruleId,
                file: file.relPath,
                line: findLineNumber(text, m[0]),
                match: m[0],
                message: rule.message,
              });
            }
          }
        }
      } catch {
        // JSON parse failures are reported deterministically by Gate 3.
      }
      continue;
    }

    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      for (const rule of TOOL_COUNT_RULES) {
        for (const m of matchAllRule(line, rule)) {
          violations.push({
            gate: 'no-hardcoded-mcp-tool-counts',
            ruleId: rule.ruleId,
            file: file.relPath,
            line: i + 1,
            match: m[0],
            message: rule.message,
          });
        }
      }
    }

    if (file.ext === '.md') {
      checkMarkdownToolCountTables(file.relPath, text, violations);
    }
  }

  return {
    gate: 'no-hardcoded-mcp-tool-counts',
    ok: violations.length === 0,
    violations,
  };
}

// ---------------------------------------------------------------------------
// Gate 2 Implementation
// ---------------------------------------------------------------------------

export function runBrandCopyRedlineGate(rootDir) {
  const violations = [];
  const files = walkFiles(rootDir).filter(isDocOrManifestFile);

  for (const file of files) {
    const text = fs.readFileSync(file.absPath, 'utf8');
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      for (const rule of COPY_REDLINE_RULES) {
        for (const m of matchAllRule(line, rule)) {
          violations.push({
            gate: 'brand-and-copy-redlines',
            ruleId: rule.ruleId,
            file: file.relPath,
            line: i + 1,
            match: m[0],
            message: rule.message,
          });
        }
      }
    }
  }

  return {
    gate: 'brand-and-copy-redlines',
    ok: violations.length === 0,
    violations,
  };
}

// ---------------------------------------------------------------------------
// Gate 3 Helpers: Manifests, Frontmatter, Links, Secrets
// ---------------------------------------------------------------------------

function isExternalUrl(value) {
  return /^(?:https?:\/\/|mailto:|tel:)/i.test(value);
}

function checkLocalRef(rootDir, baseDir, relFile, refValue, fieldName, violations) {
  if (typeof refValue !== 'string' || refValue.trim() === '' || isExternalUrl(refValue)) {
    return;
  }
  const cleanRef = refValue.split('#')[0].split('?')[0];
  const resolved = path.resolve(baseDir, cleanRef);
  if (!fs.existsSync(resolved)) {
    violations.push({
      gate: 'manifest-skill-secret-integrity',
      ruleId: 'MANIFEST_REF_MISSING',
      file: relFile,
      line: 1,
      match: `${fieldName}: ${refValue}`,
      message: `Manifest reference "${fieldName}" points to missing path "${refValue}".`,
    });
  }
}

function validateKnownManifestSchema(rootDir, file, parsed, versionEntries, violations) {
  const rel = file.relPath;
  const baseName = path.basename(rel);

  const pushSchemaErr = (message, match = rel) => {
    violations.push({
      gate: 'manifest-skill-secret-integrity',
      ruleId: 'MANIFEST_SCHEMA',
      file: rel,
      line: 1,
      match,
      message,
    });
  };

  if (baseName === 'marketplace.json') {
    if (typeof parsed?.name !== 'string' || !parsed.name.trim()) {
      pushSchemaErr('Marketplace manifest must have a non-empty string "name".');
    }
    if (!Array.isArray(parsed?.plugins) || parsed.plugins.length === 0) {
      pushSchemaErr('Marketplace manifest must contain a non-empty "plugins" array.');
      return;
    }
    for (const plugin of parsed.plugins) {
      if (typeof plugin?.name !== 'string' || !plugin.name.trim()) {
        pushSchemaErr('Marketplace plugin entry must have a non-empty "name".');
      }
      if (typeof plugin?.version !== 'string' || !SEMVER_RE.test(plugin.version)) {
        pushSchemaErr(`Marketplace plugin "${plugin?.name ?? '?'}" must declare a valid semver "version".`);
      } else {
        versionEntries.push({ file: rel, version: plugin.version });
      }
      if (typeof plugin?.description !== 'string' || !plugin.description.trim()) {
        pushSchemaErr(`Marketplace plugin "${plugin?.name ?? '?'}" must have a non-empty "description".`);
      }
      if (typeof plugin?.source !== 'string' || !plugin.source.trim()) {
        pushSchemaErr(`Marketplace plugin "${plugin?.name ?? '?'}" must have a non-empty "source".`);
      } else {
        checkLocalRef(rootDir, rootDir, rel, plugin.source, 'plugins[].source', violations);
      }
    }
    return;
  }

  if (baseName === 'plugin.json') {
    const pluginRoot = path.resolve(path.dirname(file.absPath), '..');
    for (const key of ['name', 'version', 'description']) {
      if (typeof parsed?.[key] !== 'string' || !parsed[key].trim()) {
        pushSchemaErr(`Plugin manifest must have a non-empty string "${key}".`);
      }
    }
    if (typeof parsed?.version === 'string' && !SEMVER_RE.test(parsed.version)) {
      pushSchemaErr(`Plugin manifest "version" is not valid semver: "${parsed.version}".`);
    } else if (typeof parsed?.version === 'string') {
      versionEntries.push({ file: rel, version: parsed.version });
    }
    checkLocalRef(rootDir, pluginRoot, rel, parsed?.icon, 'icon', violations);
    checkLocalRef(rootDir, pluginRoot, rel, parsed?.logo, 'logo', violations);
    checkLocalRef(rootDir, pluginRoot, rel, parsed?.skills, 'skills', violations);
    checkLocalRef(rootDir, pluginRoot, rel, parsed?.mcpServers, 'mcpServers', violations);
    checkLocalRef(rootDir, pluginRoot, rel, parsed?.interface?.composerIcon, 'interface.composerIcon', violations);
    checkLocalRef(rootDir, pluginRoot, rel, parsed?.interface?.logo, 'interface.logo', violations);
    return;
  }

  if (baseName === 'server.json') {
    for (const key of ['name', 'version', 'description']) {
      if (typeof parsed?.[key] !== 'string' || !parsed[key].trim()) {
        pushSchemaErr(`Server manifest must have a non-empty string "${key}".`);
      }
    }
    if (typeof parsed?.version === 'string' && !SEMVER_RE.test(parsed.version)) {
      pushSchemaErr(`Server manifest "version" is not valid semver: "${parsed.version}".`);
    } else if (typeof parsed?.version === 'string') {
      versionEntries.push({ file: rel, version: parsed.version });
    }
    if (!Array.isArray(parsed?.remotes) || parsed.remotes.length === 0) {
      pushSchemaErr('Server manifest must declare at least one remote endpoint in "remotes".');
    }
    return;
  }

  if (baseName === 'gemini-extension.json') {
    for (const key of ['name', 'version', 'description']) {
      if (typeof parsed?.[key] !== 'string' || !parsed[key].trim()) {
        pushSchemaErr(`Gemini extension manifest must have a non-empty string "${key}".`);
      }
    }
    if (typeof parsed?.version === 'string' && !SEMVER_RE.test(parsed.version)) {
      pushSchemaErr(`Gemini extension manifest "version" is not valid semver: "${parsed.version}".`);
    } else if (typeof parsed?.version === 'string') {
      versionEntries.push({ file: rel, version: parsed.version });
    }
    if (!parsed?.mcpServers || typeof parsed.mcpServers !== 'object' || Object.keys(parsed.mcpServers).length === 0) {
      pushSchemaErr('Gemini extension manifest must declare non-empty "mcpServers".');
    }
    return;
  }

  if (baseName === '.mcp.json') {
    if (!parsed?.mcpServers || typeof parsed.mcpServers !== 'object' || Object.keys(parsed.mcpServers).length === 0) {
      pushSchemaErr('.mcp.json must declare non-empty "mcpServers".');
    }
    return;
  }

  if (baseName === 'mcp-tools.json') {
    if (!Array.isArray(parsed?.tools) || !Array.isArray(parsed?.groups)) {
      pushSchemaErr('mcp-tools.json must contain "groups" and "tools" arrays.');
      return;
    }
    if (typeof parsed.pluginVersion === 'string' && SEMVER_RE.test(parsed.pluginVersion)) {
      versionEntries.push({ file: rel, version: parsed.pluginVersion });
    }
    if (parsed.totalTools !== parsed.tools.length) {
      pushSchemaErr(
        `mcp-tools.json totalTools (${parsed.totalTools}) does not match tools.length (${parsed.tools.length}).`,
      );
    }
    if (
      typeof parsed.defaultRegisteredTools === 'number' &&
      typeof parsed.featureGatedTools === 'number' &&
      parsed.defaultRegisteredTools + parsed.featureGatedTools !== parsed.totalTools
    ) {
      pushSchemaErr(
        `mcp-tools.json defaultRegisteredTools (${parsed.defaultRegisteredTools}) + featureGatedTools (${parsed.featureGatedTools}) != totalTools (${parsed.totalTools}).`,
      );
    }
    const groupCounts = new Map();
    for (const g of parsed.groups) {
      groupCounts.set(g.id, { expected: g.toolCount, actual: 0 });
    }
    for (const t of parsed.tools) {
      if (!groupCounts.has(t.group)) {
        pushSchemaErr(`mcp-tools.json tool "${t.name}" references unknown group "${t.group}".`);
      } else {
        groupCounts.get(t.group).actual += 1;
      }
    }
    for (const [groupId, counts] of groupCounts.entries()) {
      if (counts.expected !== counts.actual) {
        pushSchemaErr(
          `mcp-tools.json group "${groupId}" declares toolCount ${counts.expected} but contains ${counts.actual} tools.`,
        );
      }
    }
  }
}

function validateMirrorParity(rootDir, violations) {
  const mirrorPairs = [
    ['server.json', 'plugins/rivelant/server.json'],
    ['gemini-extension.json', 'plugins/rivelant/gemini-extension.json'],
  ];

  for (const [a, b] of mirrorPairs) {
    const absA = path.join(rootDir, a);
    const absB = path.join(rootDir, b);
    if (fs.existsSync(absA) && fs.existsSync(absB)) {
      const contentA = fs.readFileSync(absA, 'utf8').trim();
      const contentB = fs.readFileSync(absB, 'utf8').trim();
      if (contentA !== contentB) {
        violations.push({
          gate: 'manifest-skill-secret-integrity',
          ruleId: 'MANIFEST_MIRROR_DRIFT',
          file: b,
          line: 1,
          match: `${a} != ${b}`,
          message: `Mirrored manifest "${b}" differs from "${a}". Keep mirrored manifests synchronized.`,
        });
      }
    }
  }

  const rootSkillsDir = path.join(rootDir, 'skills');
  const pluginSkillsDir = path.join(rootDir, 'plugins', 'rivelant', 'skills');
  if (fs.existsSync(rootSkillsDir) && fs.existsSync(pluginSkillsDir)) {
    const listSkillDirs = (dir) =>
      fs
        .readdirSync(dir, { withFileTypes: true })
        .filter((e) => e.isDirectory())
        .map((e) => e.name)
        .sort();

    const rootSkills = listSkillDirs(rootSkillsDir);
    const pluginSkills = listSkillDirs(pluginSkillsDir);
    const allSkillNames = [...new Set([...rootSkills, ...pluginSkills])].sort();

    for (const name of allSkillNames) {
      const aPath = path.join(rootSkillsDir, name, 'SKILL.md');
      const bPath = path.join(pluginSkillsDir, name, 'SKILL.md');
      if (!fs.existsSync(aPath) || !fs.existsSync(bPath)) {
        violations.push({
          gate: 'manifest-skill-secret-integrity',
          ruleId: 'MANIFEST_MIRROR_DRIFT',
          file: `plugins/rivelant/skills/${name}/SKILL.md`,
          line: 1,
          match: name,
          message: `Skill "${name}" is not mirrored identically in both skills/ and plugins/rivelant/skills/.`,
        });
        continue;
      }
      if (fs.readFileSync(aPath, 'utf8') !== fs.readFileSync(bPath, 'utf8')) {
        violations.push({
          gate: 'manifest-skill-secret-integrity',
          ruleId: 'MANIFEST_MIRROR_DRIFT',
          file: `plugins/rivelant/skills/${name}/SKILL.md`,
          line: 1,
          match: name,
          message: `Mirrored skill "${name}" differs between skills/${name}/SKILL.md and plugins/rivelant/skills/${name}/SKILL.md.`,
        });
      }
    }
  }
}

function validateSkillFrontmatter(file, text, violations) {
  const normalized = text.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  if (!match) {
    violations.push({
      gate: 'manifest-skill-secret-integrity',
      ruleId: 'SKILL_FRONTMATTER_MISSING',
      file: file.relPath,
      line: 1,
      match: normalized.split('\n')[0] ?? '',
      message: 'SKILL.md must begin with a valid YAML frontmatter block delimited by "---".',
    });
    return;
  }

  let frontmatter;
  try {
    frontmatter = parseYaml(match[1]);
  } catch (err) {
    const line = err instanceof YamlParseError ? err.line + 1 : 2;
    violations.push({
      gate: 'manifest-skill-secret-integrity',
      ruleId: 'SKILL_FRONTMATTER_SYNTAX',
      file: file.relPath,
      line,
      match: err.message,
      message: `Invalid YAML in SKILL.md frontmatter: ${err.message}`,
    });
    return;
  }

  if (!frontmatter || typeof frontmatter !== 'object' || Array.isArray(frontmatter)) {
    violations.push({
      gate: 'manifest-skill-secret-integrity',
      ruleId: 'SKILL_FRONTMATTER_SYNTAX',
      file: file.relPath,
      line: 2,
      match: 'non-object frontmatter',
      message: 'SKILL.md frontmatter must be a YAML mapping containing "name" and "description".',
    });
    return;
  }

  const name = frontmatter.name;
  if (typeof name !== 'string' || !name.trim() || !KEBAB_SLUG_RE.test(name.trim())) {
    violations.push({
      gate: 'manifest-skill-secret-integrity',
      ruleId: 'SKILL_FRONTMATTER_NAME',
      file: file.relPath,
      line: 2,
      match: String(name ?? ''),
      message: 'SKILL.md frontmatter must declare a valid non-empty kebab-case "name".',
    });
  } else {
    const parentDir = path.basename(path.dirname(file.absPath));
    if (parentDir !== '.' && parentDir !== name.trim()) {
      violations.push({
        gate: 'manifest-skill-secret-integrity',
        ruleId: 'SKILL_FRONTMATTER_NAME_MISMATCH',
        file: file.relPath,
        line: 2,
        match: `${name.trim()} != ${parentDir}`,
        message: `SKILL.md frontmatter name "${name.trim()}" does not match parent directory "${parentDir}".`,
      });
    }
  }

  const description = frontmatter.description;
  if (typeof description !== 'string' || description.trim().length < 10) {
    violations.push({
      gate: 'manifest-skill-secret-integrity',
      ruleId: 'SKILL_FRONTMATTER_DESCRIPTION',
      file: file.relPath,
      line: 3,
      match: String(description ?? ''),
      message: 'SKILL.md frontmatter must declare a meaningful "description" (at least 10 characters).',
    });
  }
}

function stripMarkdownCode(text) {
  const lines = text.split(/\r?\n/);
  const cleaned = [];
  let inFence = false;
  let fenceChar = '';

  for (const line of lines) {
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
    if (fenceMatch) {
      if (!inFence) {
        inFence = true;
        fenceChar = fenceMatch[1][0];
      } else if (fenceMatch[1][0] === fenceChar) {
        inFence = false;
        fenceChar = '';
      }
      cleaned.push('');
      continue;
    }
    if (inFence) {
      cleaned.push('');
      continue;
    }
    // Strip inline code spans on the line so code snippets like `[x](y)` aren't misread as links
    cleaned.push(line.replace(/`[^`]*`/g, ''));
  }
  return cleaned;
}

function validateMarkdownLinks(rootDir, file, text, violations) {
  const cleanedLines = stripMarkdownCode(text);
  const inlineLinkRe = /!?\[[^\]]*\]\(([^)]+)\)/g;
  const refDefRe = /^\s*\[[^\]]+\]:\s*(\S+)/;

  const checkHref = (rawHref, lineNum) => {
    let href = rawHref.trim();
    // Strip optional markdown link title: ./path "title"
    if (href.startsWith('<') && href.includes('>')) {
      href = href.slice(1, href.indexOf('>'));
    } else {
      href = href.split(/\s+/)[0];
    }
    if (!href || href.startsWith('#') || isExternalUrl(href)) {
      return;
    }
    const targetWithoutAnchor = href.split('#')[0].split('?')[0];
    if (!targetWithoutAnchor) {
      return;
    }
    const resolved = targetWithoutAnchor.startsWith('/')
      ? path.resolve(rootDir, targetWithoutAnchor.slice(1))
      : path.resolve(path.dirname(file.absPath), targetWithoutAnchor);

    if (!fs.existsSync(resolved)) {
      violations.push({
        gate: 'manifest-skill-secret-integrity',
        ruleId: 'LINK_BROKEN',
        file: file.relPath,
        line: lineNum,
        match: href,
        message: `Broken internal relative link "${href}" (target does not exist).`,
      });
    }
  };

  for (let i = 0; i < cleanedLines.length; i += 1) {
    const line = cleanedLines[i];
    inlineLinkRe.lastIndex = 0;
    let m;
    while ((m = inlineLinkRe.exec(line)) !== null) {
      checkHref(m[1], i + 1);
    }
    const refMatch = line.match(refDefRe);
    if (refMatch) {
      checkHref(refMatch[1], i + 1);
    }
  }
}

function validateZeroSecrets(file, text, violations) {
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];

    for (const rule of SECRET_RULES) {
      for (const m of matchAllRule(line, rule)) {
        violations.push({
          gate: 'manifest-skill-secret-integrity',
          ruleId: rule.ruleId,
          file: file.relPath,
          line: i + 1,
          match: m[0].slice(0, 32),
          message: rule.message,
        });
      }
    }

    EMAIL_RE.lastIndex = 0;
    let emailMatch;
    while ((emailMatch = EMAIL_RE.exec(line)) !== null) {
      const email = emailMatch[0].toLowerCase();
      if (!ALLOWED_PUBLIC_EMAILS.has(email)) {
        violations.push({
          gate: 'manifest-skill-secret-integrity',
          ruleId: 'SECRET_INTERNAL_EMAIL',
          file: file.relPath,
          line: i + 1,
          match: email,
          message: `Non-allowlisted email address "${email}" detected. Only approved public contact addresses are allowed.`,
        });
      }
    }
  }
}

function validateNoLegacyMcpTools(file, text, violations) {
  const isSkillDoc = path.basename(file.relPath) === 'SKILL.md';
  const isCatalog = isMcpToolsCatalog(file.relPath);
  if (!isSkillDoc && !isCatalog) {
    return;
  }

  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    DELETED_LEGACY_MCP_TOOL_RE.lastIndex = 0;
    let m;
    while ((m = DELETED_LEGACY_MCP_TOOL_RE.exec(line)) !== null) {
      violations.push({
        gate: 'manifest-skill-secret-integrity',
        ruleId: 'LEGACY_MCP_TOOL_REFERENCE',
        file: file.relPath,
        line: i + 1,
        match: m[0],
        message: `Deleted legacy SEO/Local MCP tool "${m[0]}" must not appear in ${isCatalog ? 'mcp-tools.json' : 'SKILL.md'}.`,
      });
    }
  }

  if (isCatalog) {
    try {
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed?.tools)) {
        for (const tool of parsed.tools) {
          if (typeof tool?.name === 'string' && DELETED_LEGACY_MCP_TOOL_SET.has(tool.name)) {
            const alreadyRecorded = violations.some(
              (v) =>
                v.ruleId === 'LEGACY_MCP_TOOL_REFERENCE' &&
                v.file === file.relPath &&
                v.match === tool.name,
            );
            if (!alreadyRecorded) {
              violations.push({
                gate: 'manifest-skill-secret-integrity',
                ruleId: 'LEGACY_MCP_TOOL_REFERENCE',
                file: file.relPath,
                line: findLineNumber(text, tool.name),
                match: tool.name,
                message: `Deleted legacy SEO/Local MCP tool "${tool.name}" must not appear in mcp-tools.json.`,
              });
            }
          }
        }
      }
    } catch {
      // JSON parse failures are reported deterministically by Gate 3A.
    }
  }
}

function validateNoRetiredSkills(rootDir, violations) {
  for (const relBase of ['skills', 'plugins/rivelant/skills']) {
    const absBase = path.join(rootDir, relBase);
    if (!fs.existsSync(absBase)) {
      continue;
    }
    const entries = fs.readdirSync(absBase, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory() && RETIRED_LEGACY_SKILL_SET.has(entry.name)) {
        violations.push({
          gate: 'manifest-skill-secret-integrity',
          ruleId: 'RETIRED_SKILL_PRESENT',
          file: `${relBase}/${entry.name}`,
          line: 1,
          match: entry.name,
          message: `Retired legacy SEO/Local skill "${entry.name}" must not exist under ${relBase}/.`,
        });
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Gate 3 Implementation
// ---------------------------------------------------------------------------

export function runManifestSkillSecretGate(rootDir) {
  const violations = [];
  const allFiles = walkFiles(rootDir);
  const versionEntries = [];

  for (const file of allFiles) {
    if (isBinaryFile(file)) {
      continue;
    }

    const text = fs.readFileSync(file.absPath, 'utf8');

    // 3D: Zero-secret check applies to EVERY text file in the repo
    validateZeroSecrets(file, text, violations);

    // 3A: JSON manifest parsing + schema + local ref validation
    if (file.ext === '.json') {
      try {
        const parsed = JSON.parse(text);
        validateKnownManifestSchema(rootDir, file, parsed, versionEntries, violations);
      } catch (err) {
        violations.push({
          gate: 'manifest-skill-secret-integrity',
          ruleId: 'MANIFEST_JSON_PARSE',
          file: file.relPath,
          line: 1,
          match: err.message,
          message: `Failed to parse JSON manifest: ${err.message}`,
        });
      }
    }

    // 3A: YAML manifest/workflow parsing validation
    if (file.ext === '.yml' || file.ext === '.yaml') {
      try {
        parseYaml(text);
      } catch (err) {
        violations.push({
          gate: 'manifest-skill-secret-integrity',
          ruleId: 'MANIFEST_YAML_PARSE',
          file: file.relPath,
          line: err instanceof YamlParseError ? err.line : 1,
          match: err.message,
          message: `Failed to parse YAML file: ${err.message}`,
        });
      }
    }

    // 3B: SKILL.md frontmatter validation
    if (path.basename(file.relPath) === 'SKILL.md') {
      validateSkillFrontmatter(file, text, violations);
    }

    // 3E: Deleted legacy SEO/Local MCP tool reference ban in SKILL.md and mcp-tools.json
    validateNoLegacyMcpTools(file, text, violations);

    // 3C: Internal relative markdown link validation
    if (file.ext === '.md') {
      validateMarkdownLinks(rootDir, file, text, violations);
    }
  }

  // 3E: Retired legacy SEO/Local skills must not be present
  validateNoRetiredSkills(rootDir, violations);

  // Version consistency across all plugin/marketplace/server/gemini manifests
  if (versionEntries.length > 1) {
    const distinct = [...new Set(versionEntries.map((v) => v.version))];
    if (distinct.length > 1) {
      const summary = versionEntries.map((v) => `${v.file}=${v.version}`).join(', ');
      violations.push({
        gate: 'manifest-skill-secret-integrity',
        ruleId: 'MANIFEST_VERSION_MISMATCH',
        file: versionEntries[0].file,
        line: 1,
        match: distinct.join(' vs '),
        message: `Plugin manifest versions are out of sync across harnesses: ${summary}`,
      });
    }
  }

  // Mirror parity across root and plugins/rivelant/
  validateMirrorParity(rootDir, violations);

  return {
    gate: 'manifest-skill-secret-integrity',
    ok: violations.length === 0,
    violations,
  };
}

// ---------------------------------------------------------------------------
// Aggregate Runner
// ---------------------------------------------------------------------------

export function runAllGates(rootDir) {
  const gates = [
    runNoHardcodedToolCountsGate(rootDir),
    runBrandCopyRedlineGate(rootDir),
    runManifestSkillSecretGate(rootDir),
  ];
  const violations = gates.flatMap((g) => g.violations);
  return {
    ok: violations.length === 0,
    gates,
    violations,
  };
}
