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

    // TODO(human): add the layering rules here.
  ],
  options: {
    tsConfig: { fileName: "tsconfig.base.json" },
    tsPreCompilationDeps: true,
    combinedDependencies: true,
    enhancedResolveOptions: { exportsFields: ["exports"], conditionNames: ["import", "default"] },
    exclude: { path: ["node_modules/(?!@ledgerly)", "/dist/"] },
  },
};
