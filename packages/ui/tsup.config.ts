import { defineConfig, type Options } from "tsup";
import { addUseClientDirectives } from "./build/use-client";

const shared: Options = {
  dts: { compilerOptions: { types: [] } },
  sourcemap: true,
  // Components use React state, context and Emotion, so their source files start with
  // "use client". The plugin carries that onto the output files that contain them and nothing
  // else, so Next.js server components can still read tokens and call createWizTheme.
  esbuildPlugins: [addUseClientDirectives()],
  // @wiz-design/tokens and @wiz-design/icons stay separate packages: apps get one copy of each.
  external: [
    "react",
    "react-dom",
    "@mui/material",
    "@emotion/react",
    "@emotion/styled",
    /^@wiz-design\//,
  ],
  esbuildOptions(options) {
    options.jsx = "automatic";
  },
};

type EsbuildPlugin = NonNullable<Options["esbuildPlugins"]>[number];

// Single-icon entries (`@wiz-design/icons/CheckIcon`) are ESM only, like this package's component
// entries. The CommonJS bundle requires the icons package as a whole instead.
const iconsAsOnePackage: EsbuildPlugin = {
  name: "icons-as-one-package",
  setup(build) {
    build.onResolve({ filter: /^@wiz-design\/icons\/./ }, () => ({
      path: "@wiz-design/icons",
      external: true,
    }));
  },
};

// `dist` is emptied by the build script, not here: the two builds run at the same time.
export default defineConfig([
  {
    ...shared,
    // ESM, one entry per component folder (plus theme) with shared chunks, so apps only ship
    // what they import. `@wiz-design/ui/WizButton` imports a single component.
    // theme/core isn't a public import. It is an entry so that esbuild puts the server-safe
    // theme code in chunks of its own: esbuild groups modules by the entries that reach them,
    // and without it the theme modules and the client density context share one chunk.
    entry: ["src/index.ts", "src/theme/index.ts", "src/theme/core.ts", "src/Wiz*/index.ts"],
    format: ["esm"],
    splitting: true,
  },
  {
    ...shared,
    // CommonJS as one bundle for `require("@wiz-design/ui")`. Split CJS bundles would each get
    // their own copy of shared React context (density, theme fallback), which breaks it. The
    // bundle holds component code, so the whole file is "use client".
    entry: ["src/index.ts"],
    format: ["cjs"],
    splitting: false,
    // tsup's own external check runs before esbuildPlugins; noExternal makes it pass these paths
    // on to iconsAsOnePackage.
    noExternal: [/^@wiz-design\/icons\/./],
    esbuildPlugins: [addUseClientDirectives(), iconsAsOnePackage],
  },
]);
