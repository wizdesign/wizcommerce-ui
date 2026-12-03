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

pnpm lives in `~/.local/bin` on this machine (installed with corepack).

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
apps/playground/   a sample app that imports only @wizcommerce/ui
design-data/       read-only snapshots of Figma (variables, icon geometry, PNG exports)
scripts/           generate-tokens.ts · generate-icons.ts · visual-diff.ts · figma/
reports/visual/    visual-diff reports per component
```

## Using it in an app

```tsx
import { WizThemeProvider, WizIcon } from "@wizcommerce/ui";

<WizThemeProvider mode="light" density="desktop">
  <App />
</WizThemeProvider>;
```

Inside components, styles come only from tokens through the helpers:
`space(theme, density, "component/sm")`, `corner(theme, "md")`,
`textStyle(theme, "Text/SM/Medium", density)`, `focusRing(theme)`, `shadow(theme, "2")`,
`ease(theme, "background-color")`, `color(theme, "text/primary")`, `omitProps(...)`.
A raw hex value in component code fails lint.
