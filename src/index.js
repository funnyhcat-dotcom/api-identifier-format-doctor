const CHECKS = [
  { id: 'id-format', points: 12, message: 'Defines identifier format.', test: t => /(identifier|ID|id format|UUID|ULID|KSUID|snowflake|prefixed id|prefixed)/i.test(t) },
  { id: 'examples', points: 10, message: 'Includes concrete examples.', test: t => /(```json|curl|```bash)/i.test(t) && /(id|uuid|ulid|cus_|usr_|proj_|[0-9a-f]{8}-[0-9a-f]{4})/i.test(t) },
  { id: 'case-sensitivity', points: 8, message: 'Explains case sensitivity.', test: t => /(case-sensitive|case insensitive|lowercase|uppercase|case sensitivity|canonical case)/i.test(t) },
  { id: 'prefixes', points: 8, message: 'Documents prefixes/types.', test: t => /(prefix|prefixes|cus_|usr_|acct_|file_|resource type|type prefix)/i.test(t) },
  { id: 'uniqueness-scope', points: 9, message: 'Defines uniqueness scope.', test: t => /(unique|uniqueness|globally unique|tenant-scoped|workspace-scoped|per account|collision)/i.test(t) },
  { id: 'sortable-time', points: 7, message: 'Explains sort/time semantics.', test: t => /(sortable|time-ordered|timestamp|created order|lexicographic|chronological|ULID|KSUID)/i.test(t) },
  { id: 'security', points: 9, message: 'Covers security/enumeration.', test: t => /(unguessable|guess|enumerat|IDOR|BOLA|random|entropy|secret|not authorization)/i.test(t) },
  { id: 'validation-errors', points: 9, message: 'Shows validation errors.', test: t => /(400|404|422|invalid id|invalid_id|malformed|not found|error)/i.test(t) && /```json/i.test(t) },
  { id: 'url-json', points: 6, message: 'Documents URL/JSON behavior.', test: t => /(URL|path parameter|query parameter|JSON|string|encode|decode)/i.test(t) },
  { id: 'database-vs-public', points: 6, message: 'Distinguishes public IDs from internal IDs.', test: t => /(public id|internal id|database id|surrogate key|opaque|do not expose)/i.test(t) },
  { id: 'migration', points: 6, message: 'Mentions migration/compatibility.', test: t => /(migration|version|backward compatible|breaking|deprecated|legacy id|format change)/i.test(t) },
  { id: 'length-charset', points: 6, message: 'Documents length/charset.', test: t => /(length|characters|charset|alphabet|base32|base62|hex|hyphen)/i.test(t) },
  { id: 'testing', points: 4, message: 'Mentions testing/fixtures.', test: t => /(test|fixture|mock|example id|valid id|invalid id)/i.test(t) }
];

export function parseArgs(argv) {
  const options = { file: '', minScore: 80, json: false, help: false, expectFail: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--json') options.json = true;
    else if (arg === '--expect-fail') options.expectFail = true;
    else if (arg === '--min-score') {
      const n = Number(argv[++i]);
      if (!Number.isFinite(n) || n < 0 || n > 100) throw new Error('--min-score must be 0-100');
      options.minScore = n;
    } else if (arg.startsWith('--')) throw new Error(`Unknown option: ${arg}`);
    else if (!options.file) options.file = arg;
    else throw new Error(`Unexpected argument: ${arg}`);
  }
  return options;
}

export function auditIdentifierFormatDocs(documentText, options = {}) {
  const text = String(documentText || '');
  const checks = CHECKS.map(c => ({ id: c.id, points: c.points, passed: c.test(text), message: c.message }));
  const earned = checks.filter(c => c.passed).reduce((s, c) => s + c.points, 0);
  const possible = checks.reduce((s, c) => s + c.points, 0);
  const score = Math.round((earned / possible) * 100);
  const minScore = options.minScore ?? 80;
  const warnings = buildWarnings(text);
  return { score, minScore, passed: score >= minScore, earned, possible, checks, warnings, recommendations: checks.filter(c => !c.passed).map(c => recommendationFor(c.id)) };
}

function buildWarnings(text) {
  const warnings = [];
  if (/(id|identifier)/i.test(text) && !/(UUID|ULID|format|prefix|string)/i.test(text)) warnings.push('Identifier docs should define concrete format and string representation.');
  if (/(unique|tenant|workspace|account)/i.test(text) && !/(globally|tenant-scoped|workspace-scoped|per account|scope)/i.test(text)) warnings.push('Identifier docs should define uniqueness scope.');
  if (/(public|internal|database)/i.test(text) && !/(opaque|do not expose|surrogate|public id)/i.test(text)) warnings.push('Docs should distinguish public opaque IDs from internal database IDs.');
  if (/(guess|random|entropy|enumerat)/i.test(text) && !/(authorization|IDOR|BOLA|not authorization)/i.test(text)) warnings.push('Security docs should state unguessable IDs do not replace authorization checks.');
  return warnings;
}

function recommendationFor(id) {
  return {
    'id-format': 'Document exact identifier format: UUID, ULID, KSUID, snowflake, prefixed ID, or opaque string.',
    examples: 'Add JSON/curl examples with realistic valid IDs and invalid IDs.',
    'case-sensitivity': 'Explain case sensitivity, canonical casing, and whether clients may uppercase/lowercase IDs.',
    prefixes: 'Document resource prefixes such as cus_, usr_, acct_, file_, and how prefixes map to resource types.',
    'uniqueness-scope': 'Define globally unique vs tenant/workspace/account-scoped uniqueness and collision behavior.',
    'sortable-time': 'Explain whether IDs are sortable, time-ordered, lexicographic, or contain timestamps.',
    security: 'Clarify entropy, unguessability, enumeration risk, IDOR/BOLA, and that IDs are not authorization.',
    'validation-errors': 'Show 400/422/404 JSON errors for malformed, invalid, wrong-type, and not-found IDs.',
    'url-json': 'Document IDs as strings in JSON, path/query parameters, URL encoding, and safe copying.',
    'database-vs-public': 'Distinguish public opaque IDs from internal database IDs and warn not to expose internal keys.',
    migration: 'Explain migration/versioning for legacy IDs, prefix changes, UUID to ULID migrations, and compatibility.',
    'length-charset': 'Document length, charset/alphabet, base32/base62/hex, hyphens, and allowed characters.',
    testing: 'Provide stable test fixtures, valid IDs, invalid IDs, and mock ID guidance.'
  }[id] || `Improve ${id}.`;
}

export function formatReport(report) {
  const lines = [`${report.passed ? '✅' : '❌'} api-identifier-format-doctor score: ${report.score}/100 (minimum ${report.minScore})`, ''];
  for (const c of report.checks) lines.push(`${c.passed ? '✅' : '❌'} ${c.id} (+${c.points}) — ${c.message}`);
  if (report.warnings.length) lines.push('', 'Warnings:', ...report.warnings.map(w => `- ${w}`));
  if (report.recommendations.length) lines.push('', 'Recommendations:', ...report.recommendations.map(r => `- ${r}`));
  return lines.join('\n');
}
