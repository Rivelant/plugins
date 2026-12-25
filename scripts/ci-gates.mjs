#!/usr/bin/env node
import path from 'node:path';
import { runAllGates } from './lib/ci-gates.mjs';

const args = process.argv.slice(2);
const jsonMode = args.includes('--json');
const rootArg = args.find((a) => !a.startsWith('--'));
const rootDir = path.resolve(rootArg ?? process.cwd());

const report = runAllGates(rootDir);

if (jsonMode) {
  console.log(JSON.stringify(report, null, 2));
} else {
  for (const gate of report.gates) {
    const status = gate.ok ? 'PASS' : 'FAIL';
    console.log(`[${status}] ${gate.gate} (${gate.violations.length} violation(s))`);
    for (const v of gate.violations) {
      console.log(`  - [${v.ruleId}] ${v.file}:${v.line}: ${v.message} (matched: ${JSON.stringify(v.match)})`);
    }
  }
}

process.exit(report.ok ? 0 : 1);
