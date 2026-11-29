// vitest.config.ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["apps/*/test/**/*.test.ts", "packages/*/test/**/*.test.ts"],
    // No tests exist until Chapter 1.6; without this, `npm test` exits with an error.
    passWithNoTests: true,
  },
});
