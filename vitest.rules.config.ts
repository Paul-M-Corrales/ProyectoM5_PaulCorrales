import { defineConfig } from "vitest/config";

export default defineConfig({
  // Los archivos comparten un único emulador y cada uno lo limpia: se ejecutan de a uno para no pisarse.
  test: { globals: true, environment: "node", include: ["tests/rules/**/*.test.ts"], fileParallelism: false },
});
