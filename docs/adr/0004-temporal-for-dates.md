# 0004. Temporal for all domain dates; `Date` banned from domain

- Status: Accepted
- Date: 2026-12-06
- Milestone: M1
- PoEAA patterns: Value Object (p.486); Fowler's revenue recognition example (ch.9, uses MfDate)

## Context
Revenue recognition is calendar arithmetic: "recognize one third on the signed date, one third
after 60 days, one third after 90". A contract is signed *on a day*, not at an instant.
JS `Date` is a mutable timestamp: `new Date("2026-01-31")` is midnight UTC, which is Jan 30 in
New York, and adding months silently overflows (Jan 31 + 1 month = Mar 3).
Node 26 ships Temporal enabled by default; TypeScript 7 ships `lib.esnext.temporal`.

## Options
1. **`Date` + date-fns** — familiar; mutable, time-zone bugs remain, extra dependency.
2. **Own `CalendarDate` Value Object** — great exercise; reinvents what the platform now provides.
3. **Temporal** — immutable value types: `PlainDate` (calendar day), `Instant` (exact moment),
   `ZonedDateTime` (instant + zone). Built in, zero dependencies.

## Decision
Option 3.
- Business dates (`signedOn`, recognition dates, invoice due dates) are `Temporal.PlainDate`.
- Audit timestamps are `Temporal.Instant`.
- `Clock` exposes `now(): Instant` and `today(): PlainDate`; the business time zone is configured
  in infra (`BUSINESS_TZ`), so "which day is today" is an infrastructure decision, not domain logic.
- `Date` may appear only at edges (pg driver, Stripe SDK) and is converted in the mapper.

## Consequences
- M2 recognition strategies use `signedOn.add({ days: 60 })` — no overflow surprises.
- M3 mappers convert Postgres `date` <-> `PlainDate`, `timestamptz` <-> `Instant`.
- Temporal is still new: some libraries return `Date`; conversion code lives in infra.
- Follow-up: add a dependency-cruiser / lint rule forbidding `Date` in `packages/domain` (M2).
