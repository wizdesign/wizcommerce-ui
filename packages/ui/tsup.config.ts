import { defineConfig, type Options } from "tsup";

const shared: Options = {
  dts: { compilerOptions: { types: [] } },
  sourcemap: true,
  // Components use React state, context and Emotion, so Next.js must treat them as client code.
  banner: { js: '"use client";' },
  external: ["react", "react-dom", "@mui/material", "@emotion/react", "@emotion/styled"],
  esbuildOptions(options) {
    options.jsx = "automatic";
  },
};

// `dist` is emptied by the build script, not here: the two builds run at the same time.
export default defineConfig([
  {
    ...shared,
    // ESM, one entry per component folder (plus theme and icons) with shared chunks, so apps
    // only ship what they import. `@wizcommerce/ui/WizButton` imports a single component.
    entry: ["src/index.ts", "src/theme/index.ts", "src/icons/index.ts", "src/Wiz*/index.ts"],
    format: ["esm"],
    splitting: true,
  },
  {
    ...shared,
    // CommonJS as one bundle for `require("@wizcommerce/ui")`. Split CJS bundles would each get
    // their own copy of shared React context (density, theme fallback), which breaks it.
    entry: ["src/index.ts"],
    format: ["cjs"],
    splitting: false,
  },
]);
