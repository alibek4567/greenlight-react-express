// vitest.config.ts
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      // Test the shared package's source, not its last build.
      "@greenlight/shared": fileURLToPath(new URL("./packages/shared/src/index.ts", import.meta.url)),
    }
  },
  test: {
    include: ["apps/*/test/**/*.test.ts", "packages/*/test/**/*.test.ts"],
    // No tests exist until Chapter 1.6; without this, `npm test` exits with an error.
    passWithNoTests: true,
  },
});
