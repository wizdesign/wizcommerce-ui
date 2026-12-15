# Adopting the design system in an existing app

What changes when an app moves onto `@wizdesign/*`. Installing is in the
[README](../README.md#installing); this page is about what behaves differently afterwards.

## 1. Requirements

|                 | Needs                                                       |
| --------------- | ----------------------------------------------------------- |
| React           | 19                                                          |
| MUI             | 9 (`@mui/material`), with Emotion 11                        |
| Package manager | any; pnpm 12 needs the token in `~/.npmrc` (see the README) |

An app on React 18 or MUI 5 upgrades first. MUI's migration guides cover v5 → v6 → v7 → v9, with
codemods for most of it; do that as its own change, before adopting the theme.

## 2. Package names

Earlier builds were called `@wizcommerce/ui`. It was never published; everything is now
`@wizdesign/*`:

| Before                                                      | Now                                                |
| ----------------------------------------------------------- | -------------------------------------------------- |
| `@wizcommerce/ui` (components, theme, tokens, icons, fonts) | `@wizdesign/ui` (components, theme)                |
|                                                             | `@wizdesign/tokens` (tokens only; no React or MUI) |
|                                                             | `@wizdesign/icons` (icons only)                    |
|                                                             | `@wizdesign/fonts` (font files and `fonts.css`)    |

`@wizdesign/ui` re-exports the tokens and helpers, so most apps import only from it and
`@wizdesign/icons`.

## 3. The theme provider

Replace the app's own `ThemeProvider` and `CssBaseline` with one provider at the root, and import
the fonts once:

```tsx
import "@wizdesign/fonts/fonts.css";
import { WizThemeProvider } from "@wizdesign/ui";

<WizThemeProvider mode="light" density="desktop">
  <App />
</WizThemeProvider>;
```

- `mode` is `"light"` or `"dark"`. Dark mode follows Figma's dark mode, which is still in beta
  there; don't promote it to customers yet.
- `density` is `"desktop"`, `"tablet"` or `"mobile"`, matching Figma's modes. Components pick
  their spacing for it; text styles are desktop values in every density for now.
- It includes `CssBaseline`. Pass `baseline={false}` if the app keeps its own.
- An app that customised its MUI theme moves those changes into the design system (as tokens in
  Figma) rather than layering a second theme on top.

## 4. What looks different in stock MUI

Stock MUI components inside the provider pick up the tokens. Check these screens after switching:

- **Headings are much smaller.** MUI's default `h1` is 96 px; here `h1`–`h6` map to Figma's
  Text/2XL…XS Semibold styles, so `h1` is 24 px and `h6` is 12 px. Large page titles use the
  `Display/*` variants (`<Typography variant="Display/MD/Regular" component="h1">`).
- **Body text is 16/24** (`body1`) and `body2` is 14/20, in General Sans.
- **Every Figma text style is a Typography variant** under its own name:
  `<Typography variant="Text/SM/Medium">`.
- **Corners** default to the `md` radius (8 px) instead of MUI's 4 px.
- **Buttons have no ripple.**
- **Spacing doesn't change.** `theme.spacing()` and `sx={{ p: 2 }}` stay MUI's 8 px unit, so
  existing layouts keep their spacing. For Figma's `spacing/n` steps use `wizSpace(n)`:
  `sx={{ p: wizSpace(4) }}` is 16 px.

## 5. Replacing app components

Move to a Wiz component where one exists (Storybook lists them under "Atoms"); keep MUI or the
app's own component where it doesn't yet. Differences to expect:

- **Props follow Figma's names,** not MUI's: `WizButton` takes `label`, `variant`
  (`primary`/`secondary`/`tertiary`/`error`), `size` (`sm`/`md`/`lg`) and `iconLeft`, not
  `children`, `variant="contained"` or `startIcon`.
- **Icons are components:** `iconLeft={PlusIcon}` with
  `import { PlusIcon } from "@wizdesign/icons/PlusIcon"`. `<WizIcon name="plus" />` is only for
  icons chosen at runtime, and it ships every icon.
- **Import single components** (`@wizdesign/ui/WizButton`) so the app ships only what it uses.
  These entries are ES modules only; Jest in CommonJS mode gets the root `@wizdesign/ui`.

## 6. Icons

Icon names follow Tabler's (`arrow-back-up`, not `undo`), and most icons are drawn by
`@tabler/icons-react`. Icons from `@mui/icons-material` or another set keep working, but mixing
sets mixes stroke widths; move to `@wizdesign/icons` as screens are touched. The 0.1.0 changelog
in `packages/icons/CHANGELOG.md` lists every renamed icon.

## 7. Fonts

`@wizdesign/fonts` holds licensed font files. Before shipping:

- Recife Text may only load on WizCommerce's own domains, within the licence's monthly page-view
  limit. It must never load on a customer's own domain.
- The fonts load from the app's own origin (no CDN); the bundler copies them in from
  `fonts.css`.
- Read [packages/fonts/LICENSES.md](../packages/fonts/LICENSES.md).

## 8. Next.js

Works with the App Router as is. Components, `WizThemeProvider`, `DensityProvider` and
`useDensity` are marked `"use client"`; tokens, `createWizTheme`, the theme helpers and icons
aren't, so server components can use them. `WizThemeProvider` can go straight into the root
`layout.tsx`, wrapping `children`, with `import "@wizdesign/fonts/fonts.css"` at the top.
