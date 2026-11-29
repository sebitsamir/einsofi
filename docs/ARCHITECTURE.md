### `docs/ARCHITECTURE.md`

````markdown
# Architecture

## Monorepo

npm workspaces: `backend`, `frontend`. One install, one lockfile, shared tooling.
The root owns tooling and docs; workspaces own runtime code.

## Repository integrity

`.gitattributes` forces LF everywhere. `.editorconfig` aligns editors.
`.nvmrc` pins the runtime. Together they remove "works on my machine" failures.

## Backend structure (from Phase 2)

```text
server.ts      process startup, port, shutdown
app.ts         Express composition, middleware order
config/        validated environment
lib/           logger
middleware/    context, security, limits, validation, errors
modules/       health, contact
utils/         AppError, asyncHandler
```
````
