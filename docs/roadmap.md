# Roadmap & evolution strategy

## How evolution stays visible

Patterns replace each other. Without care the "before" disappears. Four mechanisms keep it:

| Mechanism | What it captures | Rule |
| --- | --- | --- |
| **Git tag per milestone** | Code snapshot | `m1-skeleton`, `m2-domain-model`, ... `git diff m2-domain-model m3-persistence` shows the evolution |
| **Trap branch** | The "bad" version you refactor away from | `trap/m2-transaction-script-switch` — merged to main only via the refactor commit; branch is never deleted |
| **ADR** | Why the pattern was picked, and what it cost | One per decision in `docs/adr/`. Superseded ADRs stay, marked `Superseded by NNNN` |
| **`docs/evolution.md`** | Felt pain: what broke, LOC touched, test count | One entry per refactor. Measure, don't just describe |

Side-by-side variants (when comparing, not replacing) live next to each other behind the same Separated Interface:
`infra/persistence/{in-memory,kysely,mikro-orm}/` all implement `ContractRepository`.

## Milestones -> code location

| # | Tag | Patterns | Lands in |
| --- | --- | --- | --- |
| 1 | `m1-skeleton` | Layering, Separated Interface, Layer Supertype | `domain/shared/Entity.ts`, `domain/**/…Repository.ts`, `.dependency-cruiser.cjs` |
| 2 | `m2-domain-model` | Transaction Script -> Domain Model, Service Layer, Value Object, Money | `app/catalog/*Script.ts`, `domain/recognition/`, `domain/shared/Money.ts` |
| 3 | `m3-persistence` | Table/Row Data Gateway, Active Record spike, Data Mapper, Repository | `infra/persistence/kysely/`, `infra/reports/`, `spikes/active-record/` |
| 4 | `m4-uow` | Unit of Work, Identity Map, Lazy Load | `infra/persistence/uow/`, then `infra/persistence/mikro-orm/` |
| 5 | `m5-schema` | Identity Field, FK/Association/Dependent Mapping, Embedded Value, Serialized LOB, STI vs CTI | `infra/persistence/migrations/` |
| 6 | `m6-query-object` | Query Object, Metadata Mapping | `infra/persistence/query/` |
| 7 | `m7-concurrency` | Optimistic / Pessimistic Offline Lock, Coarse-Grained Lock, Implicit Lock | `domain/shared/Entity.ts` (version), `infra/locking/` |
| 8 | `m8-session` | Client/Server/DB Session State, Application Controller | `web/wizard/`, `infra/session/` |
| 9 | `m9-web` | MVC, Front Controller, Template View, Two Step View | `web/` restructured |
| 10 | `m10-integrations` | Remote Facade, DTO, Gateway, Service Stub, Plugin, Special Case, Registry | `web/api/`, `infra/payments/{stripe,fake}/` |
| 11 | `m11-review` | Putting It All Together | `docs/architecture.md` |

## Seeded traps (already in M1 code)

- `web/src/main.ts` returns the `Contract` entity as JSON -> fix in M10 with DTOs.
- `Contract` is anemic, amount is a raw `bigint` -> M2 Money. First regress it to `number` and write the failing split test.
- Ids are UUIDv4 -> M5 swaps to built-in `crypto.randomUUIDv7()` after measuring index locality (v4 vs v7).

## Dependencies by milestone (ADR 0003)

| Milestone | Adds |
| --- | --- |
| M1 | typescript 7, vitest, dependency-cruiser |
| M2 | hono, zod, fast-check, pg-boss (queue worker) |
| M3 | kysely, pg, @testcontainers/postgresql |
| M4 | @mikro-orm/core, @mikro-orm/postgresql |
| M5 | nothing: `crypto.randomUUIDv7()` is built into Node 26 |
| M9 | hono/jsx (already in hono) |
| M10 | stripe, pino |
