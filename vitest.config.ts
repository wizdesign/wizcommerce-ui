import { defineConfig } from "vitest/config";
import { defaultClientConditions, defaultServerConditions } from "vite";
import react from "@vitejs/plugin-react";

// @wiz-design/* packages load from their source, so tests need no build first.
const source = "@wiz-design/source";

export default defineConfig({
  plugins: [react()],
  resolve: { conditions: [source, ...defaultClientConditions] },
  ssr: { resolve: { conditions: [source, ...defaultServerConditions] } },
  test: {
    environment: "jsdom",
    globals: true,
    include: ["packages/**/*.test.{ts,tsx}", "scripts/**/*.test.ts"],
    setupFiles: ["./vitest.setup.ts"],
  },
});
