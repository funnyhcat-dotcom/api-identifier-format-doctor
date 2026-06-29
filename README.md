# api-identifier-format-doctor

A tiny zero-dependency CLI that grades API documentation for identifiers. It helps teams explain UUID/ULID/prefixed IDs, case sensitivity, uniqueness scope, sort semantics, validation errors, public vs internal IDs, and enumeration/security expectations.

## Why people use it

Identifier docs should answer:

- Is the ID UUID, ULID, KSUID, snowflake, or opaque?
- Are IDs case-sensitive?
- Do IDs have prefixes like `cus_` or `file_`?
- Are IDs globally unique or tenant-scoped?
- Are IDs sortable or time-ordered?
- Are IDs safe to expose publicly?
- What happens with malformed or wrong-type IDs?

`api-identifier-format-doctor` turns those into a repeatable score.

## Run

```bash
npx api-identifier-format-doctor docs/ids.md
npx api-identifier-format-doctor README.md --min-score 90
npx api-identifier-format-doctor docs/ids.md --json
```

No dependencies. Node.js 18+.

## What it checks

- Exact ID format: UUID, ULID, KSUID, snowflake, prefixed, opaque string
- Concrete valid/invalid examples
- Case sensitivity and canonical casing
- Resource prefixes and type mapping
- Global vs tenant/workspace/account scoped uniqueness
- Sortable/time-ordered/lexicographic semantics
- Security: entropy, enumeration, IDOR/BOLA, authorization boundaries
- Validation errors for malformed, wrong-type, and not-found IDs
- IDs as strings in JSON and path/query parameters
- Public opaque IDs vs internal database IDs
- Migration/versioning for legacy ID formats
- Length, charset, base32/base62/hex, hyphens
- Test fixtures and mock ID guidance

## CLI

```text
api-identifier-format-doctor <README.md|docs.md> [--min-score 80] [--json] [--expect-fail]
```

Exit codes:

- `0` passes the minimum score
- `1` fails the minimum score
- `2` invalid CLI usage or unreadable file

## Development

```bash
npm test
npm run check
```

## License

MIT
