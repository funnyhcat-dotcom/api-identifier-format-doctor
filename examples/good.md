# Identifier format

Public API identifiers are opaque strings. Clients must not parse internal meaning unless a prefix is explicitly documented. IDs are not authorization; every request still checks permissions to prevent IDOR/BOLA issues.

## ID formats

| Resource | Example | Format |
|---|---|---|
| Customer | `cus_01HZY7K8Y3V7R9K2S4M5N6P7Q8` | prefixed ULID |
| User | `usr_01HZY7M9A2B3C4D5E6F7G8H9J0` | prefixed ULID |
| Account | `acct_01HZY7N1Q2W3E4R5T6Y7U8I9O0` | prefixed ULID |
| File | `file_550e8400-e29b-41d4-a716-446655440000` | prefixed UUID |
| Project | `proj_01HZY7PQRSTUVXYZ123456789A` | prefixed ULID |

IDs are JSON strings and path/query parameters. URL encode IDs when placing them in URLs.

```json
{
  "id": "cus_01HZY7K8Y3V7R9K2S4M5N6P7Q8",
  "object": "customer"
}
```

## Case, length, and charset

Canonical IDs are lowercase prefixes followed by uppercase Crockford base32 ULID characters or lowercase UUID hex with hyphens. Prefixes are case-sensitive. Clients must not uppercase or lowercase the whole ID. ULID suffix length is 26 characters; UUID suffix length is 36 characters including hyphens.

## Prefixes and resource types

Prefixes identify resource type for debugging and validation: `cus_`, `usr_`, `acct_`, `file_`, and `proj_`. A `cus_` ID cannot be used where a `usr_` ID is required. Wrong-type IDs return validation errors.

## Uniqueness, sorting, and time semantics

Most public IDs are globally unique. Some legacy IDs are tenant-scoped and are marked as `legacy_id`. ULID and KSUID-style IDs are roughly time-ordered and lexicographically sortable by creation time, but clients should sort by `created_at` for stable business logic. IDs may contain timestamps but clients must treat them as opaque.

## Security

IDs are random/unguessable enough to reduce casual enumeration, but they are not secrets and not authorization. Every request checks tenant/workspace access. Cross-tenant IDs return `404 Not Found` to avoid leaking existence. Tests should include IDOR and BOLA negative cases.

## Public vs internal database IDs

Public IDs are opaque API contracts. Internal database IDs and surrogate keys are never exposed. Do not store assumptions about database shards, sequences, or internal IDs in integrations.

## Errors

```json
{
  "error": {
    "code": "invalid_id",
    "message": "Identifier is malformed or has the wrong resource type",
    "details": [
      { "field": "customer_id", "reason": "expected prefix cus_" },
      { "field": "file_id", "reason": "malformed UUID suffix" },
      { "field": "project_id", "reason": "not found" }
    ]
  }
}
```

Malformed IDs return `400` or `422`; well-formed IDs that do not exist return `404`.

## Migration and test fixtures

Migrating from UUID to ULID or adding prefixes is a breaking format change unless both formats are accepted during a versioned migration. Deprecated legacy IDs include a migration window. Test fixtures should use stable valid IDs and invalid IDs such as `cus_bad`, `usr_`, and `file_not-a-uuid`.
