import { defineConfig } from "tsup";

// Plain data with no imports, so one ESM file and one CommonJS file. No "use client": server
// components and React Native read it as is.
export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  dts: { compilerOptions: { types: [] } },
  sourcemap: true,
});
