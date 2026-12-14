# @wiz-design/tokens

The WizCommerce design system's tokens (colours, spacing, radii, text styles, elevation and
motion), generated from the Figma file's variables. It has no dependencies, so it works in React
Native, in apps without MUI and in plain CSS. `@wiz-design/ui` re-exports all of it.

Don't edit the files by hand: `pnpm tokens` regenerates them from `design-data/figma-variables.json`.

## In TypeScript or JavaScript

```ts
import { palette, spacing, radius, textStyles } from "@wiz-design/tokens";

palette.light["primary/main"]; // "#fd691f"
spacing.desktop["component/sm"]; // 8 (px)
radius.desktop.md; // 8 (px)
textStyles["Text/SM/Medium"]; // { family: "body", fontWeight: 500, size: "text-sm", … }
```

ES modules and CommonJS both work. The same values are in `@wiz-design/tokens/tokens.json` for
tools that read JSON.

## In CSS

```ts
import "@wiz-design/tokens/tokens.css"; // once, at the app's entry point
```

```css
.card {
  padding: var(--wc-space-component-md);
  border-radius: var(--wc-radius-md);
  color: var(--wc-color-text-primary);
}
```

The variable names are Figma's code syntax, so they match what designers see in Dev Mode.
`cssVariables` maps each Figma variable to its CSS name, e.g.
`cssVariables["palette/primary/main"]` is `"--wc-color-primary-main"`.

Light mode and desktop density are the defaults. Set `data-wc-color-mode="dark"` or
`data-wc-density="tablet"` / `"mobile"` on an element and everything inside it follows. Figma's
dark mode is in beta.
