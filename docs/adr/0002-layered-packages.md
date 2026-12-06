# 0002. Four layered packages with enforced dependency direction

- Status: Accepted
- Date: 2026-12-06
- Milestone: M1
- PoEAA patterns: Layering (ch.1), Separated Interface (p.476), Layer Supertype (p.475)

## Context
Ledgerly will swap persistence three times (in-memory -> Kysely -> MikroORM) and payment providers twice
(fake -> Stripe). Each swap must not touch domain code.

## Options
1. **Single package, folders by layer** — simple; nothing stops `domain` importing `pg`.
2. **Four workspace packages + dependency-cruiser** — explicit package graph; build fails on violations.
3. **Hexagonal ports/adapters naming** — same graph, different vocabulary; less aligned with the book.

## Decision
Option 2. `domain` <- `app` <- `infra` <- `web`. Interfaces (Clock, IdGenerator, ContractRepository)
are declared in `domain`; implementations live in `infra`; only `web/compositionRoot.ts` instantiates them.

## Consequences
- Domain/app tests run with hand-written fakes, no DB.
- `infra` depending on `app` is allowed (e.g. a queue worker calling a service) — revisit if it grows.
- Extra ceremony: every port needs an interface + an implementation + wiring.
