/**
 * Architecture canaries for .dependency-cruiser.cjs (ADR 0002).
 *
 * A green `pnpm lint:deps` only proves nothing was *reported*. It has passed silently three times:
 * TS 7.0 parser gap (0 modules), `exclude: node_modules` dropping npm edges, `/dist/` dropping them too.
 * So each case writes a real file with one import into a layer, cruises once, and asserts:
 *   1. the canary file was cruised at all,
 *   2. its import edge survived (not dropped by exclude/doNotFollow),
 *   3. the expected rule fired (or nothing fired, for allowed imports).
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

type Layer = "domain" | "app" | "infra" | "web";

interface Case {
  layer: Layer;
  name: string;
  source: string;
  /** Rule that must fire; `null` means the import is allowed. */
  rule: string | null;
}

const CASES: Case[] = [
  // domain may import only domain
  { layer: "domain", name: "bare-infra", source: `import "@ledgerly/infra";`, rule: "only-within-domain" },
  { layer: "domain", name: "relative-infra", source: `import "../../../infra/src/index.ts";`, rule: "only-within-domain" },
  { layer: "domain", name: "bare-app", source: `import "@ledgerly/app";`, rule: "only-within-domain" },
  { layer: "domain", name: "relative-app", source: `import "../../../app/src/index.ts";`, rule: "only-within-domain" },
  {
    layer: "domain",
    name: "type-only-infra",
    source: `import type { SystemClock } from "../../../infra/src/index.ts";\nexport type X = SystemClock;`,
    rule: "only-within-domain",
  },
  // Decision: domain uses no Node APIs; Clock/IdGenerator exist for that. Flip to null if that changes.
  { layer: "domain", name: "node-builtin", source: `import "node:crypto";`, rule: "only-within-domain" },
  { layer: "domain", name: "npm-package", source: `import "vitest";`, rule: "only-within-domain" },
  { layer: "domain", name: "same-layer", source: `import "../shared/Entity.ts";`, rule: null },

  // app may import only domain and itself
  { layer: "app", name: "bare-infra", source: `import "@ledgerly/infra";`, rule: "app-only-domain" },
  { layer: "app", name: "relative-infra", source: `import "../../../infra/src/index.ts";`, rule: "app-only-domain" },
  { layer: "app", name: "bare-web", source: `import "@ledgerly/web";`, rule: "app-only-domain" },
  { layer: "app", name: "relative-web", source: `import "../../../web/src/main.ts";`, rule: "app-only-domain" },
  { layer: "app", name: "node-builtin", source: `import "node:fs";`, rule: "app-only-domain" },
  { layer: "app", name: "npm-package", source: `import "vitest";`, rule: "app-only-domain" },
  { layer: "app", name: "bare-domain", source: `import "@ledgerly/domain";`, rule: null },
  { layer: "app", name: "same-layer", source: `import "../index.ts";`, rule: null },
  // app test files may also import vitest, nothing else (a name ending in .test makes the canary a test file)
  { layer: "app", name: "vitest.test", source: `import "vitest";`, rule: null },
  { layer: "app", name: "bare-domain.test", source: `import "@ledgerly/domain";`, rule: null },
  { layer: "app", name: "bare-infra.test", source: `import "@ledgerly/infra";`, rule: "app-tests-only-domain-and-vitest" },
  { layer: "app", name: "relative-web.test", source: `import "../../../web/src/main.ts";`, rule: "app-tests-only-domain-and-vitest" },
  { layer: "app", name: "node-builtin.test", source: `import "node:fs";`, rule: "app-tests-only-domain-and-vitest" },
  { layer: "app", name: "npm-package.test", source: `import "@swc/core";`, rule: "app-tests-only-domain-and-vitest" },
];

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const CANARY_DIR = "__arch_canary__";

const canaryPath = (c: Case) => `packages/${c.layer}/src/${CANARY_DIR}/${c.name}.ts`;
const layersUsed = [...new Set(CASES.map((c) => c.layer))];

interface CruiseResult {
  modules: { source: string; dependencies: { module: string }[] }[];
  summary: { violations: { from: string; rule: { name: string } }[] };
}

function cruise(): CruiseResult {
  const args = ["exec", "depcruise", "packages", "--config", ".dependency-cruiser.cjs", "--output-type", "json"];
  try {
    return JSON.parse(execFileSync("pnpm", args, { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }));
  } catch (e) {
    // depcruise exits non-zero when it finds violations, which is the point here.
    const stdout = (e as { stdout?: string }).stdout;
    if (!stdout) throw e;
    return JSON.parse(stdout);
  }
}

describe("layering rules catch forbidden imports", () => {
  let result: CruiseResult;

  beforeAll(() => {
    for (const c of CASES) {
      mkdirSync(join(ROOT, `packages/${c.layer}/src/${CANARY_DIR}`), { recursive: true });
      writeFileSync(join(ROOT, canaryPath(c)), `${c.source}\n`);
    }
    result = cruise();
  }, 60_000);

  afterAll(() => {
    for (const layer of layersUsed) rmSync(join(ROOT, `packages/${layer}/src/${CANARY_DIR}`), { recursive: true, force: true });
  });

  it.each(CASES)("$layer: $name -> $rule", (c) => {
    const path = canaryPath(c);

    const mod = result.modules.find((m) => m.source === path);
    expect(mod, `${path} was not cruised: check 'exclude' and the parser`).toBeDefined();
    expect(mod!.dependencies.length, `import in ${path} was dropped: check 'exclude' / 'doNotFollow'`).toBeGreaterThan(0);

    const fired = result.summary.violations.filter((v) => v.from === path).map((v) => v.rule.name);
    if (c.rule === null) expect(fired).toEqual([]);
    else expect(fired).toContain(c.rule);
  });
});
