# agents.md

Repository guidance for AI coding agents working in `nodecraft-lab`.

## Repository Layout

- `images/` — Grouped reference diagrams (`logging/`, `npm/`, `unit-test/`).
- `npm-sandbox/` — TypeScript Node.js package management exercises (`learn-npm-package/`, dependencies, semver, scripts).
- `todo-api/` — TypeScript backend study case combining **Express.js** REST API, Winston structured logging, Scalar OpenAPI docs (`/docs`), and `bun:test` unit/integration tests.
- `readme.md` — Single root documentation file (always lowercase).

## Tooling & Commands

- **Package Manager & Test Runner**: Always use **Bun** (`bun install`, `bun add`, `bun test`, `bun run`). Commit `bun.lock`, never `package-lock.json`.
- **Verification** (inside `todo-api/`):
   - `bun test` — Run all unit and HTTP integration tests.
   - `bun run typecheck` — Strict TypeScript check (`bunx tsc --noEmit`).
   - `bunx prettier --check .` — Verify formatting against root `.prettierrc`.

## Architecture & Code Standards

1. **MVC + SOLID**: Keep clear separation between `models/`, `repositories/`, `services/`, `controllers/`, and `middleware/`. Inject dependencies via constructors (DIP) and keep interfaces narrow (ISP).
2. **Strict Model Separation**: Every `interface`, `type`, and domain contract MUST live in dedicated `*.model.ts` / `models/` files (e.g., `src/models/*.model.ts`, `tests/test.model.ts`) — never declare interfaces or types inline inside implementation or helper files.
3. **Max 120 Lines per File & Prettier Formatting**:
   - Every source and test file MUST stay **<= 120 lines**. Split cohesive responsibilities into dedicated modules before exceeding 120 lines.
   - Follow root `.prettierrc` (`printWidth: 100`, `tabWidth: 3`, `semi: false`, `trailingComma: "all"`).
4. **No Single-Character or Abbreviated Identifiers**:
   - Never use `req`, `res`, `err`, `ctx`, `cfg`, `svc`, `repo`, `val`, `idx`, `msg`, `i`, `e`, `s`, `m`, `v`, etc.
   - Use full descriptive names (`httpRequest`, `httpResponse`, `todoIdentifier`, `repository`, `service`, `controller`, `logger`, `parseError`, `index`, `rawBody`).
5. **JSDoc Use-Case Comments (`/** */`)**:
   - Document every interface, class, method, and function with a `/** ... */` comment explaining its business or system use-case.
6. **Flat Folder Structure**:
   - Use lowercase kebab-case folder names with no numeric prefixes (`01-`, `02-`).
   - Avoid nesting deeper than 2 levels under `src/`.

## Git Workflow

- Follow **Conventional Commits v1.0.0** (`feat`, `fix`, `docs`, `refactor`, `test`, `chore`).
- Only run `git push` when explicitly requested by the user.
