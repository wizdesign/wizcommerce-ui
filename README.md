# @wizcommerce/ui

WizCommerce's React component library, built from the **WizCommerce Design System (WIP)** Figma
file (`mYoU1DbajxHWwC58oSpPsS`). Figma is the source of truth for how things look; this repo is
the source of truth for code.

## Run it

```bash
pnpm install
pnpm storybook      # http://127.0.0.1:6006
pnpm dev            # playground app, http://127.0.0.1:5173
```

Use Node 24 (`nvm use` reads `.nvmrc`; anything from 22.18 works). Run `corepack enable` once,
so the pnpm version pinned in `package.json` is the one that runs.

## Commands

| Command                                                      | What it does                                                                          |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| `pnpm tokens`                                                | Regenerates `packages/ui/src/theme/tokens.ts` from `design-data/figma-variables.json` |
| `pnpm icons`                                                 | Regenerates the 236 icon components from `design-data/figma-icons.json`               |
| `pnpm visual [Component]`                                    | Pixel-diffs Storybook stories against Figma PNG exports (Storybook must be running)   |
| `pnpm build`                                                 | Builds the library (ESM + CJS + types) and the playground                             |
| `pnpm typecheck` / `pnpm lint` / `pnpm test` / `pnpm format` | TypeScript strict, ESLint, Vitest, Prettier (width 96)                                |

How to refresh the Figma snapshots: [scripts/figma/README.md](scripts/figma/README.md).

## Layout

```
packages/ui/src/
  theme/     tokens.ts (generated) · theme.ts · density.tsx · helpers.ts · WizThemeProvider.tsx
  icons/     generated/ (236 icon components + IconName) · createIcon.tsx · WizIcon.tsx
  WizX/      one folder per component (from Phase 2)
packages/fonts/    @wizdesign/fonts: the self-hosted web fonts and their licences (private)
apps/playground/   a sample app that imports only @wizcommerce/ui and @wizdesign/fonts
design-data/       read-only snapshots of Figma (variables, icon geometry, PNG exports)
scripts/           generate-tokens.ts · generate-icons.ts · visual-diff.ts · figma/
reports/visual/    visual-diff reports per component (report.md is committed; images and JSON are not)
docs/history/      build reports from earlier phases
```

## Using it in an app

Peer dependencies: React 19, MUI 9 (`@mui/material`) and Emotion 11. Fonts come from
`@wizdesign/fonts`. It holds licensed files, so read
[packages/fonts/LICENSES.md](packages/fonts/LICENSES.md) before using it in a product: Recife
Text has a monthly page-view limit and may only load on WizCommerce's own domains.

```tsx
import "@wizdesign/fonts/fonts.css"; // once, at the app's entry point
import { WizThemeProvider, WizIcon } from "@wizcommerce/ui";

<WizThemeProvider mode="light" density="desktop">
  <App />
</WizThemeProvider>;
```

Apps only ship the components they import. `@wizcommerce/ui/WizButton` (any component folder,
plus `theme` and `icons`) imports a single component; the root import works too. Every file is
marked `"use client"` for Next.js. Components whose icon props take a name (`iconLeft="plus"`)
still include every icon, because the name is looked up at runtime.

Stock MUI inside the provider follows the tokens:

- `theme.spacing(n)` is Figma's `spacing/n`, so `sx={{ p: 4 }}` is 16 px (MUI's default would be 32).
- `h1`–`h6`, `body1`, `body2`, `button`, `caption` and `overline` use Figma text styles, and
  every Figma text style is also a variant: `<Typography variant="Text/SM/Medium">`.
- `CssBaseline` sets page text to `body1` (Text/SM/Regular, 14/20).

Inside components, styles come only from tokens through the helpers:
`space(theme, density, "component/sm")`, `corner(theme, "md")`,
`textStyle(theme, "Text/SM/Medium", density)`, `focusRing(theme)`, `shadow(theme, "2")`,
`ease(theme, "background-color")`, `color(theme, "text/primary")`, `omitProps(...)`.
A raw hex value in component code fails lint.
