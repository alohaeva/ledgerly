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
