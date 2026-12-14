# @wizdesign/fonts

The WizCommerce design system's typefaces as self-hosted web fonts. `@wizdesign/tokens`
name these families, so import this package once in every app that uses the components.

**Licensed, internal use only.** Read [LICENSES.md](LICENSES.md) before using it in a product:
Recife Text is capped at a monthly page-view limit and may only load on WizCommerce's own domains.

Like the other `@wizdesign` packages, it's published privately to GitHub Packages: see
"Installing" in the [root README](../../README.md#installing) for the `.npmrc` lines and token an
app needs. It must never be published to public npm; `pnpm check:pack` fails if its registry
changes.

```ts
// Vite: src/main.tsx. Next.js App Router: app/layout.tsx.
import "@wizdesign/fonts/fonts.css";
```

The bundler copies the font files into the app's build, so they are served from the app's own
origin. No CDN and no third-party requests.

| Family (CSS `font-family`) | Weights              | Used for                           |
| -------------------------- | -------------------- | ---------------------------------- |
| `"General Sans"`           | 400, 500, 600        | Body text (`Text/*` styles)        |
| `"Recife Text"`            | 350 (Book), 400, 500 | Headings (`Display/*` styles)      |
| `"JetBrains Mono"`         | 400, 500             | Code and numbers (`Mono/*` styles) |

All files are WOFF2, upright only, and exactly as each foundry ships them.
