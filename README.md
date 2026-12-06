# Ledgerly

Licence billing and revenue recognition — a practice app for *Patterns of Enterprise Application Architecture*.

Runs on **Node 26** with native TypeScript (no build step) and Temporal. See ADR 0003 / 0004.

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
nvm use                      # Node 26 from .nvmrc
npm i -g pnpm                # corepack is no longer bundled with Node
pnpm install && pnpm check   # typecheck (tsc 7) + dependency rules + tests
cp .env.example .env && pnpm dev   # http://localhost:3000/health
```

Code style forced by native type stripping (`erasableSyntaxOnly`):
no constructor parameter properties, no enums, no namespaces; imports end in `.ts`.
