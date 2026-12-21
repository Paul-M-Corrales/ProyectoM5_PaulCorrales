import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";
import { devApi } from "./scripts/dev-api.js";

export default defineConfig(({ mode }) => {
  // En desarrollo, api/ necesita las variables de servidor de .env.local.
  if (mode === "development") Object.assign(process.env, loadEnv(mode, process.cwd(), ""));
  return {
  plugins: [react(), tailwindcss(), devApi()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: (id: string) => {
          if (id.includes("node_modules/@firebase") || id.includes("node_modules/firebase")) return "firebase";
          if (id.includes("node_modules")) return "vendor";
          return undefined;
        },
      },
    },
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
    include: ["src/**/*.test.{ts,tsx}", "api/**/*.test.ts", "scripts/**/*.test.ts"],
    coverage: {
      thresholds: { lines: 85, functions: 85, statements: 85, branches: 80 },
      provider: "v8",
      include: ["src/**/*.{ts,tsx}", "api/**/*.ts"],
      exclude: ["src/config/**", "src/test/**", "api/_tests/**", "src/types/**", "src/main.tsx", "**/*.test.*"],
    },
  },
  };
});
