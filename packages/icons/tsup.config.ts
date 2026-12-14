import { defineConfig, type Options } from "tsup";

const shared: Options = {
  sourcemap: true,
  external: ["react"],
  esbuildOptions(options) {
    options.jsx = "automatic";
  },
};

// The generated icons import Tabler's file for each icon (`@tabler/icons-react/icons/IconPencil`),
// so dev servers load only the icons in use. Those files are ES modules only, so the CommonJS
// bundle takes each icon from Tabler's CommonJS root instead.
const TABLER_ICON = /^@tabler\/icons-react\/icons\/(Icon\w+)$/;
type EsbuildPlugin = NonNullable<Options["esbuildPlugins"]>[number];
const tablerRoot: EsbuildPlugin = {
  name: "tabler-icons-from-root",
  setup(build) {
    build.onResolve({ filter: TABLER_ICON }, (args) => ({
      path: TABLER_ICON.exec(args.path)![1]!,
      namespace: "tabler-root",
    }));
    build.onResolve({ filter: /^@tabler\/icons-react$/, namespace: "tabler-root" }, () => ({
      path: "@tabler/icons-react",
      external: true,
    }));
    build.onLoad({ filter: /.*/, namespace: "tabler-root" }, (args) => ({
      contents: `export { ${args.path} as default } from "@tabler/icons-react";`,
      loader: "js",
    }));
  },
};

// `dist` is emptied by the build script, not here: the two builds run at the same time. Type
// declarations come from tsc (tsconfig.build.json): one per icon, which is faster than bundling.
export default defineConfig([
  {
    ...shared,
    // ESM, one entry per icon with shared chunks, so `@wiz-design/icons/CheckIcon` ships one icon.
    // Icons and createIcon have no React state or context, so no "use client": server components
    // can render them.
    entry: ["src/index.ts", "src/generated/*.tsx"],
    format: ["esm"],
    splitting: true,
  },
  {
    ...shared,
    // CommonJS as one bundle for `require("@wiz-design/icons")`.
    entry: ["src/index.ts"],
    format: ["cjs"],
    splitting: false,
    // tsup's own external check runs before esbuildPlugins; noExternal lets the plugin see these.
    noExternal: [TABLER_ICON],
    esbuildPlugins: [tablerRoot],
  },
]);
