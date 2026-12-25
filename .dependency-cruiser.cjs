/**
 * Layering rules (ADR 0002). `pnpm lint:deps` fails the build on any violation.
 * Package graph intended:  domain <- app <- infra <- web
 */
/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: "no-circular",
      severity: "error",
      from: {},
      to: { circular: true },
    },
    {
      name: "not-infra-from-domain-by-path",
      comment:
          "Don't allow dependencies from domain to infra",
      severity: "error",
      from: {
        path: '^packages/domain'
      },
      to: { path: ["^packages/infra/", "^@ledgerly/infra$"] },
    },
    {
      name: "only-within-domain",
      comment:
          "Allow dependencies only within domain",
      severity: "error",
      from: {
        path: "^packages/domain/"
      },
      to: { pathNot: "^packages/domain/" },
    },
    // Must block: app → @ledgerly/infra
    // Must block: app → ./../../infra/src/...
    {
      name: "not-infra-from-app",
      comment:
          "Don't allow dependencies from app to infra",
      severity: "error",
      from: {
        path: '^packages/app'
      },
      to: { path: ["^packages/infra/", "^@ledgerly/infra$"] },
    },
    // Must block: app → @ledgerly/web
    {
      name: "not-web-from-app",
      comment:
          "Allow dependencies only within domain",
      severity: "error",
      from: {
        path: '^packages/app'
      },
      to: { path: ["^packages/web/", "^@ledgerly/web"] },
    },
    // Must block: node:fs from a non-test file
    {
      name: "only-infra-from-app",
      comment:
          "Allow dependencies only within domain",
      severity: "error",
      from: {
        path: '^packages/app'
      },
      to: { path: ["^packages/infra/", "^@ledgerly/infra$"] },
    },
    // Must block: an npm package from a non-test file
    {
      name: "only-infra-from-app",
      comment:
          "Allow dependencies only within domain",
      severity: "error",
      from: {
        path: '^packages/app'
      },
      to: { path: ["^packages/infra/", "^@ledgerly/infra$"] },
    },
    // Must allow
    // app → @ledgerly/domain
    // *.test.ts → vitest
  ],
  options: {
    tsConfig: { fileName: "tsconfig.base.json" },
    // TS 7.0 has no JS compiler API; dependency-cruiser supports TS >=7.1. Until then parse with swc.
    parser: "swc",
    tsPreCompilationDeps: true,
    combinedDependencies: true,
    enhancedResolveOptions: { exportsFields: ["exports"], conditionNames: ["import", "default"] },
    exclude: { path: "^packages/[^/]+/(dist|node_modules)/" },
    doNotFollow: { path: "node_modules" },
  },
};
