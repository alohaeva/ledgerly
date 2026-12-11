import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // packages/** = unit tests (`pnpm test`); arch/** = layering canaries (`pnpm test:arch`)
    include: ["packages/*/src/**/*.test.ts", "arch/**/*.test.ts"],
  },
});
