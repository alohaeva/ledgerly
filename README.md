# Ledgerly

Licence billing and revenue recognition — a practice app for *Patterns of Enterprise Application Architecture*.

```
packages/
  domain/  entities, value objects, Separated Interfaces (ports). Imports nothing internal.
  app/     Service Layer. Imports domain only.
  infra/   implementations of domain interfaces (DB, clock, Stripe...). Imports domain, app.
  web/     composition root + HTTP. The only package allowed to import infra.
docs/
  roadmap.md   milestone -> pattern -> where it lands in code
  evolution.md log of each refactor: before / after / what hurt
  adr/         one ADR per pattern decision
```

```bash
pnpm install && pnpm check   # typecheck + dependency rules + tests
pnpm dev                     # http://localhost:3000/health
```
