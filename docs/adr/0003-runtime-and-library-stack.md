# 0003. Runtime and library stack

- Status: Accepted
- Date: 2026-12-06
- Milestone: M1
- PoEAA patterns: affects all; key rule below

## Context
Ledgerly exists to practise PoEAA patterns by hand. A library that implements a pattern for us
(DI container, full ORM, Money library) removes the thing we want to learn. The Node 26 runtime also
removes several classic tools (build step, dotenv, nodemon, date library).

**Selection rule:** prefer libraries that leave the pattern visible. A popular library that hides a
pattern we practise is rejected or deferred to a comparison milestone.

## Decision

| Concern | Choice | Pattern left to us | Rejected |
| --- | --- | --- | --- |
| Runtime | Node 26, native type stripping | — | tsx / ts-node / build step |
| Type checker | TypeScript 7 (native), `tsc -b`, `erasableSyntaxOnly` | — | — |
| HTTP (from M2) | Hono | Front Controller, Application Controller, Template/Two Step View (hono/jsx) | NestJS (hides Service Layer, Registry, Front Controller), Express (dated) |
| Validation / DTO | Zod 4 | DTO, Remote Facade | class-validator |
| SQL (M3) | Kysely + `pg` | Data Mapper, Repository, Query Object, Table Data Gateway | Prisma (hides Data Mapper, UoW, Identity Map), TypeORM, Sequelize |
| ORM comparison (M4) | MikroORM | — (it *is* the comparison) | — |
| Migrations | Kysely Migrator | Inheritance mappings written by hand | — |
| Jobs (M2/M7) | pg-boss | Pessimistic lock thinking for the invoice run | BullMQ (adds Redis) |
| Dates | Temporal (built in) | Value Object | date-fns, dayjs, Date (ADR 0004) |
| Money | own `Money` with bigint | Money, Value Object | dinero.js |
| IDs (M5) | `crypto.randomUUIDv7()` (built in) | Identity Field | `uuid` package |
| Tests | Vitest, fast-check, @testcontainers/postgresql | Service Stub | Jest, node:test (less DX) |
| Logging | pino | — | winston |
| Config | `--env-file` + Zod parse | — | dotenv |
| DI | none: hand-wired composition root | Registry, Plugin | tsyringe, inversify |
| Lint/format | Biome | — | ESLint + Prettier |
| Monorepo | pnpm workspaces + project references | Layering | Nx, Turborepo |

Libraries are added **in the milestone that needs them**, not up front.

## Consequences
- No build step: `node packages/web/src/main.ts` runs source. TS restricted to erasable syntax:
  no parameter properties, enums, namespaces. Constructors assign fields explicitly.
- Imports use `.ts` extensions (`allowImportingTsExtensions`, `rewriteRelativeImportExtensions`).
- Corepack is no longer bundled with Node; pnpm is installed separately.
- Hosting must offer Node 26. Acceptable: practice project.
- Re-evaluate Hono vs Fastify at M9; Fastify's plugin system is a legitimate Plugin-pattern exercise.
- **Tooling lag on TS 7.0:** TypeScript 7 is the native (Go) compiler and has no JS compiler API.
  Tools that parse TS through that API break silently. dependency-cruiser cruised **0 modules** and
  still reported "no violations". Fix: `parser: "swc"` (+ `@swc/core`) until we're on TS >=7.1, which
  dependency-cruiser 18 supports. Lesson: an architecture check needs a canary (a known-bad import
  that must fail), not just a green tick.
