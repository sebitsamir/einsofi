### `docs/SECURITY.md`

```markdown
# Security

## In place now

- Real `.env` files ignored; only `.env.example` templates committed.
- Dependencies installed from the root only, one lockfile, auditable resolution.
- Pre-commit hook runs ESLint with `--max-warnings=0`; warnings cannot accumulate.
- No accidental Node project in ancestor folders (`C:\Users\pc\package.json`,
  `C:\Users\pc\node_modules`) — these poison resolution for every project below.

A secret that reaches Git history is compromised and must be rotated, even if
the commit is later removed.

## Planned controls

| Phase | Control                                                      |
| ----- | ------------------------------------------------------------ |
| 3     | Validated env, log redaction, request IDs                    |
| 4     | Security headers, exact-origin CORS, body caps, rate limits  |
| 5     | Uniform error envelopes, input validation                    |
| 6     | Honeypot, single-line fields to block email header injection |
| 7     | Provider deadlines, HTML escaping, no PII in logs            |
| 8     | Graceful shutdown, timeouts, non-root container              |
| 9+    | Frontend security headers, no secrets in `NEXT_PUBLIC_*`     |
```
