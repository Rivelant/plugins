import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  runAllGates,
  runBrandCopyRedlineGate,
  runManifestSkillSecretGate,
  runNoHardcodedToolCountsGate,
} from '../scripts/lib/ci-gates.mjs';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI_PATH = path.join(REPO_ROOT, 'scripts', 'ci-gates.mjs');

function withTempFixture(files, fn) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rivelant-ci-gates-'));
  try {
    for (const [relPath, content] of Object.entries(files)) {
      const fullPath = path.join(tmpDir, relPath);
      fs.mkdirSync(path.dirname(fullPath), { recursive: true });
      fs.writeFileSync(fullPath, content, 'utf8');
    }
    return fn(tmpDir);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function assertViolation(result, expectedRuleId, expectedFileSubstring) {
  assert.equal(result.ok, false, `Expected gate "${result.gate}" to fail with ${expectedRuleId}`);
  const match = result.violations.find(
    (v) =>
      v.ruleId === expectedRuleId &&
      (!expectedFileSubstring || v.file.includes(expectedFileSubstring)) &&
      typeof v.message === 'string' &&
      v.message.length > 0,
  );
  assert.ok(
    match,
    `Expected violation with ruleId=${expectedRuleId}${expectedFileSubstring ? ` in ${expectedFileSubstring}` : ''}, got: ${JSON.stringify(result.violations)}`,
  );
  return match;
}

// ---------------------------------------------------------------------------
// Live Repository Verification
// ---------------------------------------------------------------------------

describe('Live Rivelant/plugins repository', () => {
  it('passes all deterministic static CI gates with zero violations', () => {
    const report = runAllGates(REPO_ROOT);
    assert.equal(
      report.ok,
      true,
      `Live repo failed static CI gates:\n${JSON.stringify(report.violations, null, 2)}`,
    );
    assert.equal(report.gates.length, 3);
    for (const gate of report.gates) {
      assert.equal(gate.ok, true, `Gate ${gate.gate} failed`);
      assert.equal(gate.violations.length, 0);
    }
  });

  it('CLI exits 0 on live repo and exits 1 with rule IDs on synthetic failing fixture', () => {
    const passRun = spawnSync(process.execPath, [CLI_PATH, REPO_ROOT, '--json'], {
      encoding: 'utf8',
    });
    assert.equal(passRun.status, 0, passRun.stderr || passRun.stdout);
    const passJson = JSON.parse(passRun.stdout);
    assert.equal(passJson.ok, true);

    withTempFixture({ 'README.md': 'Includes 128 tools and Paid from Day 1.\n' }, (dir) => {
      const failRun = spawnSync(process.execPath, [CLI_PATH, dir, '--json'], {
        encoding: 'utf8',
      });
      assert.equal(failRun.status, 1);
      const failJson = JSON.parse(failRun.stdout);
      assert.equal(failJson.ok, false);
      const ruleIds = new Set(failJson.violations.map((v) => v.ruleId));
      assert.ok(ruleIds.has('MCP_TOOL_COUNT_EN'));
      assert.ok(ruleIds.has('COPY_REDLINE_PAID_FROM_DAY_1'));
    });
  });
});

// ---------------------------------------------------------------------------
// Gate 1: No Hardcoded MCP Tool Counts (Synthetic Red Tests + Clean Control)
// ---------------------------------------------------------------------------

describe('Gate 1: No Hardcoded MCP Tool Counts', () => {
  const redCases = [
    {
      label: 'English "128 tools" in README.md',
      file: 'README.md',
      content: '# Rivelant\nIncludes 128 tools for SEO & AEO.\n',
      expectedRuleId: 'MCP_TOOL_COUNT_EN',
    },
    {
      label: 'English "103 official Rivelant MCP tools" in docs',
      file: 'docs/guide.md',
      content: 'Aligned with all 103 official Rivelant MCP tools.\n',
      expectedRuleId: 'MCP_TOOL_COUNT_EN',
    },
    {
      label: 'Hyphenated "128-tool" in JSON manifest',
      file: 'plugin.json',
      content: JSON.stringify({ name: 'rivelant', description: 'A 128-tool MCP server.' }),
      expectedRuleId: 'MCP_TOOL_COUNT_HYPHEN',
    },
    {
      label: 'Chinese "128 个工具" in SKILL.md',
      file: 'skills/demo/SKILL.md',
      content: '---\nname: demo\ndescription: Demo skill covering 128 个工具.\n---\n# Demo\n',
      expectedRuleId: 'MCP_TOOL_COUNT_ZH',
    },
    {
      label: 'Split count "94 always-on" in YAML manifest',
      file: 'manifest.yaml',
      content: 'name: rivelant\ndescription: 94 always-on endpoints\n',
      expectedRuleId: 'MCP_TOOL_COUNT_SPLIT',
    },
    {
      label: 'Approximate "over 100 MCP tools" in README',
      file: 'README.md',
      content: 'Connect to over 100 MCP tools.\n',
      expectedRuleId: 'MCP_TOOL_COUNT_APPROX',
    },
    {
      label: 'Hardcoded markdown tool-count table',
      file: 'README.md',
      content: '| MCP Tool Domain | Tools |\n| --- | --- |\n| Account & Projects | 7 |\n',
      expectedRuleId: 'MCP_TOOL_COUNT_TABLE',
    },
    {
      label: 'Hardcoded tool count inside mcp-tools.json string summary',
      file: 'plugins/rivelant/mcp-tools.json',
      content: JSON.stringify({
        totalTools: 1,
        defaultRegisteredTools: 1,
        featureGatedTools: 0,
        groups: [{ id: 'core', label: 'Core', toolCount: 1 }],
        tools: [{ name: 'whoami', group: 'core', summary: 'One of 128 tools available.' }],
      }),
      expectedRuleId: 'MCP_TOOL_COUNT_EN',
    },
  ];

  for (const tc of redCases) {
    it(`RED TEST: rejects ${tc.label}`, () => {
      withTempFixture({ [tc.file]: tc.content }, (dir) => {
        const result = runNoHardcodedToolCountsGate(dir);
        assertViolation(result, tc.expectedRuleId, tc.file);
      });
    });
  }

  it('passes clean fixture with dynamic MCP surface copy and valid mcp-tools.json metadata', () => {
    withTempFixture(
      {
        'README.md':
          '# Rivelant\nShips 16 guided workflow skills synced dynamically with the official Rivelant MCP tool surface.\n',
        'plugins/rivelant/mcp-tools.json': JSON.stringify({
          totalTools: 1,
          defaultRegisteredTools: 1,
          featureGatedTools: 0,
          groups: [{ id: 'core', label: 'Core', toolCount: 1 }],
          tools: [{ name: 'whoami', group: 'core', summary: 'Confirms connected account.' }],
        }),
      },
      (dir) => {
        const result = runNoHardcodedToolCountsGate(dir);
        assert.equal(result.ok, true, JSON.stringify(result.violations));
      },
    );
  });
});

// ---------------------------------------------------------------------------
// Gate 2: Brand & Pure-AEO Copy Redlines (Synthetic Red Tests + Clean Control)
// ---------------------------------------------------------------------------

describe('Gate 2: Brand & Pure-AEO Copy Redlines', () => {
  const redCases = [
    { phrase: 'Paid from Day 1', ruleId: 'COPY_REDLINE_PAID_FROM_DAY_1', file: 'README.md' },
    { phrase: 'Pure-AEO', ruleId: 'COPY_REDLINE_PURE_AEO', file: 'README.md' },
    { phrase: '100% Pure-AEO', ruleId: 'COPY_REDLINE_PURE_AEO', file: 'docs/copy.md' },
    { phrase: '$0 Claude tax', ruleId: 'COPY_REDLINE_CLAUDE_TAX', file: 'README.md' },
    { phrase: 'add-on tax', ruleId: 'COPY_REDLINE_ADDON_TAX', file: 'plugin.json' },
    { phrase: 'seat tax', ruleId: 'COPY_REDLINE_SEAT_TAX', file: 'manifest.yaml' },
    { phrase: 'trial trap', ruleId: 'COPY_REDLINE_TRIAL_TRAP', file: 'README.md' },
    { phrase: 'Founding 20', ruleId: 'COPY_REDLINE_FOUNDING_20', file: 'README.md' },
    { phrase: '600 free credits', ruleId: 'COPY_REDLINE_FREE_CREDITS', file: 'README.md' },
    { phrase: 'one-time 600-credit signup trial', ruleId: 'COPY_REDLINE_SIGNUP_TRIAL', file: 'README.md' },
    { phrase: '600-credit signup trial', ruleId: 'COPY_REDLINE_SIGNUP_TRIAL', file: 'plugin.json' },
    { phrase: 'Start free', ruleId: 'COPY_REDLINE_START_FREE', file: 'README.md' },
    {
      phrase: 'Honest engineering reality: limited coverage',
      ruleId: 'COPY_REDLINE_HONEST_REALITY',
      file: 'skills/demo/SKILL.md',
    },
    { phrase: 'Coming soon', ruleId: 'COPY_REDLINE_COMING_SOON', file: 'README.md' },
    { phrase: '[Docs](#coming-soon)', ruleId: 'COPY_REDLINE_COMING_SOON', file: 'README.md' },
  ];

  for (const tc of redCases) {
    it(`RED TEST: rejects "${tc.phrase}" with ${tc.ruleId}`, () => {
      const content =
        tc.file.endsWith('.json')
          ? JSON.stringify({ description: `Rivelant avoids ${tc.phrase}.` })
          : `Rivelant copy line: ${tc.phrase}\n`;
      withTempFixture({ [tc.file]: content }, (dir) => {
        const result = runBrandCopyRedlineGate(dir);
        assertViolation(result, tc.ruleId, tc.file);
      });
    });
  }

  it('passes clean approved Rivelant positioning copy', () => {
    withTempFixture(
      {
        'README.md':
          '# Rivelant\nAI search visibility (AEO) and growth autopilot made simple.\nChoose Starter, Growth, or Agency plans with unified integer Credits.\n',
      },
      (dir) => {
        const result = runBrandCopyRedlineGate(dir);
        assert.equal(result.ok, true, JSON.stringify(result.violations));
      },
    );
  });
});

// ---------------------------------------------------------------------------
// Gate 3: Manifest, Skill Frontmatter & Zero-Secret Integrity (Synthetic Red Tests)
// ---------------------------------------------------------------------------

describe('Gate 3: Manifest, Skill Frontmatter & Zero-Secret Integrity', () => {
  it('RED TEST: rejects malformed JSON manifest', () => {
    withTempFixture({ 'server.json': '{ "name": "broken", }' }, (dir) => {
      const result = runManifestSkillSecretGate(dir);
      assertViolation(result, 'MANIFEST_JSON_PARSE', 'server.json');
    });
  });

  it('RED TEST: rejects malformed YAML (tab indentation / unclosed quote / duplicate key)', () => {
    withTempFixture({ 'workflow.yml': 'name: test\n\ton: push\n' }, (dir) => {
      const result = runManifestSkillSecretGate(dir);
      assertViolation(result, 'MANIFEST_YAML_PARSE', 'workflow.yml');
    });

    withTempFixture({ 'workflow.yml': 'name: "unclosed\non: push\n' }, (dir) => {
      const result = runManifestSkillSecretGate(dir);
      assertViolation(result, 'MANIFEST_YAML_PARSE', 'workflow.yml');
    });

    withTempFixture({ 'workflow.yml': 'name: first\nname: second\n' }, (dir) => {
      const result = runManifestSkillSecretGate(dir);
      assertViolation(result, 'MANIFEST_YAML_PARSE', 'workflow.yml');
    });
  });

  it('RED TEST: rejects manifest with missing local file reference', () => {
    withTempFixture(
      {
        '.claude-plugin/marketplace.json': JSON.stringify({
          name: 'rivelant',
          plugins: [
            {
              name: 'rivelant',
              source: './plugins/does-not-exist',
              version: '1.1.0',
              description: 'Broken source path',
            },
          ],
        }),
      },
      (dir) => {
        const result = runManifestSkillSecretGate(dir);
        assertViolation(result, 'MANIFEST_REF_MISSING', '.claude-plugin/marketplace.json');
      },
    );
  });

  it('RED TEST: rejects plugin version mismatch across manifests', () => {
    withTempFixture(
      {
        'server.json': JSON.stringify({
          name: 'com.rivelant/rivelant',
          version: '1.1.0',
          description: 'Server',
          remotes: [{ type: 'streamable-http', url: 'https://app.rivelant.com/mcp' }],
        }),
        'gemini-extension.json': JSON.stringify({
          name: 'rivelant',
          version: '1.2.0',
          description: 'Gemini',
          mcpServers: { rivelant: { httpUrl: 'https://app.rivelant.com/mcp' } },
        }),
      },
      (dir) => {
        const result = runManifestSkillSecretGate(dir);
        assertViolation(result, 'MANIFEST_VERSION_MISMATCH');
      },
    );
  });

  it('RED TEST: rejects mirrored manifest and skill drift', () => {
    withTempFixture(
      {
        'server.json': JSON.stringify({
          name: 'com.rivelant/rivelant',
          version: '1.1.0',
          description: 'Root server',
          remotes: [{ type: 'streamable-http', url: 'https://app.rivelant.com/mcp' }],
        }),
        'plugins/rivelant/server.json': JSON.stringify({
          name: 'com.rivelant/rivelant',
          version: '1.1.0',
          description: 'Drifted plugin server',
          remotes: [{ type: 'streamable-http', url: 'https://app.rivelant.com/mcp' }],
        }),
        'skills/seo-audit/SKILL.md':
          '---\nname: seo-audit\ndescription: Audit website SEO health thoroughly.\n---\n# Root\n',
        'plugins/rivelant/skills/seo-audit/SKILL.md':
          '---\nname: seo-audit\ndescription: Audit website SEO health thoroughly.\n---\n# Drifted\n',
      },
      (dir) => {
        const result = runManifestSkillSecretGate(dir);
        assertViolation(result, 'MANIFEST_MIRROR_DRIFT', 'plugins/rivelant/server.json');
        assertViolation(result, 'MANIFEST_MIRROR_DRIFT', 'plugins/rivelant/skills/seo-audit/SKILL.md');
      },
    );
  });

  it('RED TEST: rejects mcp-tools.json internal count mismatch', () => {
    withTempFixture(
      {
        'plugins/rivelant/mcp-tools.json': JSON.stringify({
          schemaVersion: '1.0.0',
          pluginVersion: '1.1.0',
          mcpUrl: 'https://app.rivelant.com/mcp',
          totalTools: 99,
          defaultRegisteredTools: 99,
          featureGatedTools: 0,
          groups: [{ id: 'core', label: 'Core', toolCount: 1 }],
          tools: [{ name: 'whoami', group: 'core', summary: 'Check account.' }],
        }),
      },
      (dir) => {
        const result = runManifestSkillSecretGate(dir);
        assertViolation(result, 'MANIFEST_SCHEMA', 'plugins/rivelant/mcp-tools.json');
      },
    );
  });

  it('RED TEST: rejects SKILL.md with missing frontmatter, bad YAML, missing description, or name mismatch', () => {
    withTempFixture(
      {
        'skills/no-frontmatter/SKILL.md': '# Missing frontmatter\n',
        'skills/bad-yaml/SKILL.md': '---\nname: "unterminated\ndescription: Broken YAML.\n---\n# Bad\n',
        'skills/missing-desc/SKILL.md': '---\nname: missing-desc\n---\n# Missing desc\n',
        'skills/wrong-dir/SKILL.md':
          '---\nname: other-slug\ndescription: Valid description but mismatched directory.\n---\n# Mismatch\n',
      },
      (dir) => {
        const result = runManifestSkillSecretGate(dir);
        assertViolation(result, 'SKILL_FRONTMATTER_MISSING', 'skills/no-frontmatter/SKILL.md');
        assertViolation(result, 'SKILL_FRONTMATTER_SYNTAX', 'skills/bad-yaml/SKILL.md');
        assertViolation(result, 'SKILL_FRONTMATTER_DESCRIPTION', 'skills/missing-desc/SKILL.md');
        assertViolation(result, 'SKILL_FRONTMATTER_NAME_MISMATCH', 'skills/wrong-dir/SKILL.md');
      },
    );
  });

  it('RED TEST: rejects broken internal relative markdown link', () => {
    withTempFixture(
      {
        'README.md': '# Docs\nSee [Missing Guide](./docs/does-not-exist.md) for details.\n',
      },
      (dir) => {
        const result = runManifestSkillSecretGate(dir);
        assertViolation(result, 'LINK_BROKEN', 'README.md');
      },
    );
  });

  it('RED TEST: rejects secrets, tokens, private keys, internal emails, and hardcoded passwords', () => {
    // Construct synthetic secret fixtures dynamically so zero literal secrets exist in repo source.
    const fakeOpenAiKey = ['sk', 'proj', 'AbCdEfGhIjKlMnOpQrStUvWxYz1234'].join('-');
    const fakeGithubPat = ['ghp', '1234567890abcdefghijklmnop'].join('_');
    const fakeBearer = ['Bearer', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.fake'].join(' ');
    const fakePrivKey = ['-----BEGIN RSA ', 'PRIVATE KEY-----'].join('');
    const fakeInternalEmail = ['founder', 'rivelant.com'].join('@');
    const fakePassword = ['password', ' = "Sup3rS3cret!"'].join('');

    withTempFixture(
      {
        'a.md': `OPENAI_API_KEY=${fakeOpenAiKey}\n`,
        'b.md': `GITHUB_TOKEN=${fakeGithubPat}\n`,
        'c.md': `Authorization: ${fakeBearer}\n`,
        'd.txt': `${fakePrivKey}\nMIIEowIBAAKCAQEA...\n`,
        'e.md': `Contact ${fakeInternalEmail}\n`,
        'f.yaml': `auth:\n  ${fakePassword}\n`,
      },
      (dir) => {
        const result = runManifestSkillSecretGate(dir);
        assertViolation(result, 'SECRET_OPENAI_KEY', 'a.md');
        assertViolation(result, 'SECRET_GITHUB_TOKEN', 'b.md');
        assertViolation(result, 'SECRET_BEARER_TOKEN', 'c.md');
        assertViolation(result, 'SECRET_PRIVATE_KEY', 'd.txt');
        assertViolation(result, 'SECRET_INTERNAL_EMAIL', 'e.md');
        assertViolation(result, 'SECRET_HARDCODED_PASSWORD', 'f.yaml');
      },
    );
  });

  it('RED TEST: rejects deleted legacy SEO/Local MCP tools in SKILL.md and mcp-tools.json', () => {
    withTempFixture(
      {
        'skills/seo-audit/SKILL.md':
          '---\nname: seo-audit\ndescription: Audit website health and check crawl issues.\n---\n# Site Audit\nCall `get_backlinks_overview` or `get_local_rank_grid`.\n',
        'plugins/rivelant/mcp-tools.json': JSON.stringify({
          schemaVersion: '1.0.0',
          pluginVersion: '1.2.0',
          mcpUrl: 'https://app.rivelant.com/mcp',
          totalTools: 2,
          defaultRegisteredTools: 2,
          featureGatedTools: 0,
          groups: [{ id: 'core', label: 'Core', toolCount: 2 }],
          tools: [
            { name: 'whoami', group: 'core', summary: 'Check account.' },
            { name: 'research_keywords', group: 'core', summary: 'Legacy keyword tool.' },
          ],
        }),
      },
      (dir) => {
        const result = runManifestSkillSecretGate(dir);
        assertViolation(result, 'LEGACY_MCP_TOOL_REFERENCE', 'skills/seo-audit/SKILL.md');
        assertViolation(result, 'LEGACY_MCP_TOOL_REFERENCE', 'plugins/rivelant/mcp-tools.json');
      },
    );
  });

  it('RED TEST: rejects retired legacy SEO/Local skill directories', () => {
    withTempFixture(
      {
        'skills/keyword-research/SKILL.md':
          '---\nname: keyword-research\ndescription: Legacy keyword research skill.\n---\n# Legacy\n',
        'plugins/rivelant/skills/local-seo/SKILL.md':
          '---\nname: local-seo\ndescription: Legacy local SEO skill.\n---\n# Legacy\n',
      },
      (dir) => {
        const result = runManifestSkillSecretGate(dir);
        assertViolation(result, 'RETIRED_SKILL_PRESENT', 'skills/keyword-research');
        assertViolation(result, 'RETIRED_SKILL_PRESENT', 'plugins/rivelant/skills/local-seo');
      },
    );
  });

  it('passes clean fixture with valid JSON, YAML, SKILL.md, relative links, and public support email', () => {
    withTempFixture(
      {
        'README.md':
          '# Rivelant\nRead [Skill](./skills/seo-audit/SKILL.md) or email support@rivelant.com.\n',
        'config.yml': 'name: rivelant\nsteps:\n  - name: Check\n    run: npm run check\n',
        'skills/seo-audit/SKILL.md':
          '---\nname: seo-audit\ndescription: Audit a website and deliver a prioritized action report.\n---\n# SEO Audit\n',
      },
      (dir) => {
        const result = runManifestSkillSecretGate(dir);
        assert.equal(result.ok, true, JSON.stringify(result.violations));
      },
    );
  });
});
