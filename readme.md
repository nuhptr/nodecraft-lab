# nodecraft-lab

Hands-on Node.js & TypeScript backend engineering playground built with **Bun**, organized into two focused tracks: TypeScript package management fundamentals and an end-to-end **Express.js** study case combining REST API, Winston structured logging, Scalar OpenAPI docs, and Bun unit/integration tests.

## Repository Structure

```text
nodecraft-lab/
├── images/               # Grouped reference diagrams (logging, npm, unit-test)
│   ├── logging/
│   ├── npm/
│   └── unit-test/
├── npm-sandbox/          # TypeScript package management: dependencies, semver, scripts & local package
├── todo-api/             # TypeScript Study Case: Express.js REST API + Winston Logging + Bun Tests
│   ├── src/
│   │   ├── controllers/  # Express request/response handlers
│   │   ├── middleware/   # Express JSON body validation, 404/405 & centralized error handling
│   │   ├── models/       # Domain contracts, interfaces & error types
│   │   ├── repositories/ # In-memory Todo persistence
│   │   ├── services/     # Business logic, validation & structured logging
│   │   ├── docs.ts       # Scalar interactive API docs & OpenAPI spec handlers
│   │   ├── logger.ts     # Winston logger & daily-rotate-file transport
│   │   └── server.ts     # Express app factory & HTTP server composition root
│   ├── tests/            # Unit tests (repository, service) & HTTP integration tests
│   ├── openapi.json      # OpenAPI 3.0.3 specification
│   ├── package.json
│   └── tsconfig.json
└── readme.md
```

---

## 1. NPM Sandbox (`npm-sandbox/`)

Covers Node.js package management concepts: development vs. production dependencies, semantic versioning, lifecycle scripts (`prestart`, `start`, `poststart`), package `exports`, and authoring a local package (`learn-npm-package/`).

**Install & Run:**

```bash
cd npm-sandbox
bun install
bun run start
bun run typecheck
```

**Key Concepts:**

- Development dependency: `bun add -d <package-name>` (or `npm install <package-name> --save-dev`)
- Production-only install: `bun install --production`
- Example packages: [`lodash`](https://lodash.com/docs/4.17.15) (array/utility helpers), [`moment`](https://momentjs.com/docs/) (date manipulation)

<details>
<summary>Reference Diagrams (NPM)</summary>

#### Development Dependency

![Development Dependency](images/npm/development-dependency.png)

#### Semantic Versioning

![Semantic Version](images/npm/semantic-version.png)

#### Dependency Versioning

![Dependency Version](images/npm/versi-dependency.png)
![Dependency Version 2](images/npm/versi-dependency-2.png)

#### Special Scripts

![Special Script](images/npm/special-script.png)

</details>

---

## 2. Todo API Study Case (`todo-api/`)

An integrated TypeScript study case following **MVC + SOLID** principles that unifies:

- **Express.js REST API** (`/` and `/todos` supporting `GET`, `POST`, `PUT`, `DELETE`) with centralized error & method-validation middleware
- **Interactive API Docs (Scalar)** served at `GET /docs` powered by [`todo-api/openapi.json`](todo-api/openapi.json) (`GET /openapi.json`)
- **Structured Logging** via [`winston`](https://www.npmjs.com/package/winston) and [`winston-daily-rotate-file`](https://www.npmjs.com/package/winston-daily-rotate-file)
- **Unit & HTTP Integration Testing** using [`bun:test`](https://bun.sh/docs/cli/test)

**Install, Run & Verify:**

```bash
cd todo-api
bun install
bun run dev        # Start HTTP server on http://localhost:3000 (Scalar docs: /docs)
bun test           # Run repository, service, and HTTP integration tests
bun run typecheck  # Strict TypeScript check (tsc --noEmit)
```

<details>
<summary>Reference Diagrams (Logging & Unit Testing)</summary>

#### Winston Levels

![Winston Level](images/logging/winston-level.png)

#### Other Transports

![Other Transport](images/logging/other-transport.png)

#### Testing Pyramid

![Pyramid Test](images/unit-test/pyramid-test.png)

#### Example Application Architecture

![Example Architecture App](images/unit-test/example-architecture-app.png)

#### Unit Test

![Unit Test](images/unit-test/unit-test.png)

#### Service Test

![Service Test](images/unit-test/service-test.png)

#### End-to-End Test

![End to End Test](images/unit-test/end-to-end-test.png)

#### Equal Matchers

![Equal Matchers](images/unit-test/equal-matchers.png)

</details>
