import js from "@eslint/js";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";

export default tseslint.config(
  {
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      "storybook-static/**",
      "design-data/**",
      "reports/**",
      "packages/ui/src/theme/tokens.ts",
      "packages/ui/src/icons/generated/**",
      "scripts/figma/extract-*.js",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    plugins: { "react-hooks": reactHooks },
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // Colours and sizes come from tokens. A raw hex literal in a component is a bug.
      "no-restricted-syntax": [
        "error",
        {
          selector: "Literal[value=/^#[0-9a-fA-F]{3,8}$/]",
          message: "Use a palette token (theme.wiz.palette / color()), never a raw hex value.",
        },
      ],
    },
  },
  {
    files: ["scripts/**", "**/*.stories.tsx", "**/*.test.tsx", ".storybook/**", "apps/**"],
    rules: { "no-restricted-syntax": "off" },
  },
  {
    // The icons barrel imports all 236 icons, so a component that takes one icon from it ships
    // every icon. Components import single icons from their own file instead.
    files: ["packages/ui/src/Wiz*/**/*.tsx"],
    ignores: ["**/*.stories.tsx", "**/*.test.tsx", "**/*.figma.tsx"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              // "../icons", "../icons/index", "../icons/index.ts", from any folder depth.
              regex: "^(\\.\\./)+icons(/index(\\.[jt]sx?)?)?$",
              allowImportNames: ["WizIcon", "WizPilotIcon", "IconName", "WizIconProps"],
              message:
                'Import single icons from their own file, e.g. "../icons/generated/CheckIcon".',
            },
          ],
        },
      ],
    },
  },
);
