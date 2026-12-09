import { defineConfig, type Options } from "tsup";

const shared: Options = {
  sourcemap: true,
  external: ["react"],
  esbuildOptions(options) {
    options.jsx = "automatic";
  },
};

// `dist` is emptied by the build script, not here: the two builds run at the same time. Type
// declarations come from tsc (tsconfig.build.json): one per icon, which is faster than bundling.
export default defineConfig([
  {
    ...shared,
    // ESM, one entry per icon with shared chunks, so `@wizdesign/icons/CheckIcon` ships one icon.
    // Icons and createIcon have no React state or context, so no "use client": server components
    // can render them.
    entry: ["src/index.ts", "src/generated/*.tsx"],
    format: ["esm"],
    splitting: true,
  },
  {
    ...shared,
    // CommonJS as one bundle for `require("@wizdesign/icons")`.
    entry: ["src/index.ts"],
    format: ["cjs"],
    splitting: false,
  },
]);
