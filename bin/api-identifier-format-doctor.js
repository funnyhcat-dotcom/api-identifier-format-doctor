#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { auditIdentifierFormatDocs, formatReport, parseArgs } from '../src/index.js';

function main(argv) {
  let options;
  try { options = parseArgs(argv); } catch (error) { console.error(error.message); return 2; }
  if (options.help) {
    console.log(`api-identifier-format-doctor

Usage:
  api-identifier-format-doctor <README.md|docs.md> [--min-score 80] [--json] [--expect-fail]

Checks API identifier docs:
  - ID format, examples, case sensitivity, prefixes, uniqueness scope
  - sort/time semantics, security, validation errors, URL/JSON behavior
  - public vs internal IDs, migration, length/charset, test fixtures

Examples:
  api-identifier-format-doctor docs/ids.md
  api-identifier-format-doctor README.md --min-score 90 --json`);
    return 0;
  }
  if (!options.file) { console.error('Missing file. Run: api-identifier-format-doctor <README.md|docs.md>'); return 2; }
  let text;
  try { text = readFileSync(resolve(options.file), 'utf8'); } catch (error) { console.error(`Cannot read ${options.file}: ${error.message}`); return 2; }
  const report = auditIdentifierFormatDocs(text, options);
  console.log(options.json ? JSON.stringify(report, null, 2) : formatReport(report));
  const passed = report.score >= options.minScore;
  if (options.expectFail) return passed ? 1 : 0;
  return passed ? 0 : 1;
}
process.exitCode = main(process.argv.slice(2));
