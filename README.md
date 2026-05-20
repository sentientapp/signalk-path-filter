# signalk-path-filter

Signal K plugin that drops selected paths from the self-context delta stream.

## Configuration

Each entry in the `paths` list has:

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `path` | string | usually | The Signal K path to filter. Supports glob wildcards (see below). Leave blank only when filtering by `source` alone. |
| `wildcard` | boolean | no (default `false`) | When `true` and `path` contains no `*`, filter every path that starts with the entered string. Ignored when `path` contains `*` or `**`. |
| `source` | string | no | If set, only filter values whose `$source` matches this exact string. |

Path-values matching any configured entry are dropped from the delta. Everything else passes through.

To filter every value from a particular source, leave `path` blank, tick `wildcard`, and set `source`.

### Wildcards in `path`

If `path` contains a `*` or `**` segment, it's treated as a glob and the `wildcard` boolean is ignored:

- `*` matches exactly one path segment.
- `**` matches one or more consecutive segments.

Examples:

| Pattern | Matches | Does not match |
| --- | --- | --- |
| `electrical.switches.bank.*.*.order` | `electrical.switches.bank.0.1.order` | `electrical.switches.bank.0.order` |
| `**.order` | `foo.order`, `electrical.switches.bank.0.foo.order` | `order` |
| `electrical.switches.bank.**.order` | `electrical.switches.bank.0.order` and deeper | `electrical.switches.bank.order` |
| `a.**` | `a.x`, `a.x.y` | `a` |

## License

Apache-2.0
