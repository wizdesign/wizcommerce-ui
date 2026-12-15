# WizCommerce design system

WizCommerce's React component library and design tokens, built from the **WizCommerce Design
System (WIP)** Figma file (`mYoU1DbajxHWwC58oSpPsS`). Figma is the source of truth for how things
look; this repo is the source of truth for code.

| Package                                | What it holds                                                     | Depends on      |
| -------------------------------------- | ----------------------------------------------------------------- | --------------- |
| [`@wizdesign/ui`](packages/ui)         | Theme (`createWizTheme`, `WizThemeProvider`, helpers), components | MUI 9, React 19 |
| [`@wizdesign/tokens`](packages/tokens) | Tokens as TypeScript, `tokens.json` and `tokens.css`              | nothing         |
| [`@wizdesign/icons`](packages/icons)   | The 227 Figma icons as React components, most drawn by Tabler     | React, Tabler   |
| [`@wizdesign/fonts`](packages/fonts)   | The self-hosted web fonts and their licences (private)            | nothing         |

**Docs site (team only): [wizdesign.github.io/wizcommerce-ui](https://wizdesign.github.io/wizcommerce-ui/).**
Every component with its props, live examples and Figma variants, plus the install and contributing
guides. It's Storybook, rebuilt after each merge to `main`; it moves to design.wizcommerce.com later.

`@wizdesign/ui` re-exports the tokens and icons, so an app on MUI installs `@wizdesign/ui` and
`@wizdesign/fonts`. React Native and apps without MUI use `@wizdesign/tokens` and
`@wizdesign/icons` on their own.

## Run it

```bash
pnpm install
pnpm storybook      # http://127.0.0.1:6006
pnpm dev            # playground app, http://127.0.0.1:5173
```

Use Node 24 (`nvm use` reads `.nvmrc`). Run `corepack enable` once, so the pnpm version pinned in
`package.json` is the one that runs.

## Commands

| Command                                                      | What it does                                                                                                   |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| `pnpm tokens`                                                | Regenerates `packages/tokens` from `design-data/figma-variables.json`                                          |
| `pnpm icons`                                                 | Regenerates the 227 icon components in `packages/icons` from `design-data/figma-icons.json`                    |
| `pnpm map-icons`                                             | Re-decides which icons Tabler draws (`design-data/tabler-map.json`); run when the Figma icons or Tabler change |
| `pnpm visual [Component]`                                    | Pixel-diffs Storybook stories against Figma PNG exports (Storybook must be running)                            |
| `pnpm compare-stories <base> <head>`                         | Pixel-diffs every story in two Storybook builds (see "Visual regression" below)                                |
| `pnpm build`                                                 | Builds every package (ESM + CJS + types), then the playground                                                  |
| `pnpm check:use-client` / `pnpm check:tokens`                | After a build: server components can import what they should; `@wizdesign/tokens` works without React or MUI   |
| `pnpm check:pack`                                            | After a build: what each package would publish, and to which registry (see "Releasing")                        |
| `pnpm changeset`                                             | Records a package change for the next release (see "Releasing")                                                |
| `pnpm typecheck` / `pnpm lint` / `pnpm test` / `pnpm format` | TypeScript strict, ESLint, Vitest, Prettier (width 96)                                                         |

How to refresh the Figma snapshots: [scripts/figma/README.md](scripts/figma/README.md).

## Visual regression

Every pull request that touches packages, Storybook, design data or dependencies runs the
**Visual regression** check. It builds Storybook from the pull request's base branch and from the
pull request, screenshots every story in both on the same runner, and fails if a single pixel
visibly differs. Colour differences under about 1%, the rendering noise of a GPU-less runner, are
ignored.

- **The run's summary** lists the changed stories. The **storybook-diff** artifact holds each
  one's base, head and diff images.
- **Removed stories fail the check too,** so a story dropped by accident doesn't slip through.
- **If every change and removal is intended,** the design system lead adds the
  `visual-change-approved` label, on everyone's pull requests. The check runs again and passes.
- **A new push takes the label off.** The check then fails again if the pull request still
  changes any story, so an approval only ever covers what was reviewed.
- **A story that shows Storybook's error screen fails even with the label.** That includes new
  stories, and stories that crash the same way on the base branch.
- **Stories that never render the same twice** (random or animated content) opt out with
  `tags: ["skip-visual"]`.
- **To run it locally,** build both Storybooks (`pnpm build-storybook`; build the base from a
  `git worktree` of the base branch), then `pnpm compare-stories <base-dir> storybook-static`.
  Results land in `reports/storybook-diff/`.

This check is for changes nobody meant to make. How closely the components match Figma is
`pnpm visual`'s job, run locally.

## Releasing

Packages are versioned with [Changesets](https://changesets.dev). A pull request that changes what
a package ships runs `pnpm changeset` and commits the file it makes; [.changeset/README.md](.changeset/README.md)
says which bump to pick.

On `main`, the **Release** workflow keeps a "Version packages" pull request open with the bumped
versions and changelogs. Merging it publishes every package whose new version isn't on its
registry yet, and tags it:

All four packages go to GitHub Packages, privately, with the workflow's own token: no other
credential is stored. `pnpm check:pack`, in CI and before every publish, fails if a package would
go to any other registry (the fonts are licensed and must never be public), or would ship stories,
tests, sources or a `workspace:` range.

**One-time setup** (organisation and repository admins): allow GitHub Actions to create pull
requests, first in the organisation's Settings → Actions → General, then in the repository's.
Without it the Release workflow can't open the "Version packages" pull request.

## Layout

```
packages/tokens/   @wizdesign/tokens: src/tokens.ts · tokens.css · tokens.json (all generated)
packages/icons/    @wizdesign/icons: src/generated/ (227 icons + IconName) · createIcon.tsx · fromTabler.tsx · WizIcon.tsx
packages/ui/src/
  theme/     theme.ts · density.tsx · helpers.ts · WizThemeProvider.tsx · Foundations and Icons stories
  WizX/      one folder per component
packages/fonts/    @wizdesign/fonts: the self-hosted web fonts and their licences (private)
apps/playground/   a sample app that imports only @wizdesign/ui and @wizdesign/fonts, built as an app would
design-data/       read-only snapshots of Figma (variables, icon geometry, PNG exports)
scripts/           generate-tokens.ts · generate-icons.ts · map-tabler-icons.ts · visual-diff.ts · figma/
reports/visual/    visual-diff reports per component (report.md is committed; images and JSON are not)
docs/adr/          architecture decisions (0001: how components are built)
docs/migration.md  what changes when an existing app adopts the design system
docs/history/      build reports from earlier phases
```

## Using it in an app

Moving an existing app over? Read [docs/migration.md](docs/migration.md) too. Adding or changing a
component: [CONTRIBUTING.md](CONTRIBUTING.md).

Peer dependencies: React 19, MUI 9 (`@mui/material`) and Emotion 11. Apps on React 18 or MUI 5 need
to upgrade before adopting this library; MUI's migration guides cover v5 → v9.

### Installing

The packages are private, on GitHub Packages. Only `@wizdesign/*` comes from GitHub; every other
package still comes from npm. Setup comes in two parts, and the token never goes in the app's repo:
pnpm 12 ignores `${VAR}` token references in a project's `.npmrc`, so a committed token line
silently sends no token and the install fails with 401.

**1. The app's repo** commits an `.npmrc` with only the scope line:

```ini
@wizdesign:registry=https://npm.pkg.github.com
```

**2. Each developer, once**, needs a GitHub account that can see the packages (a member of the
`wizdesign` organisation with access to this repo, or added under the package's _Manage access_)
and a token in their own `~/.npmrc`. With the GitHub CLI there is no token to copy:

```bash
gh auth refresh -h github.com -s read:packages
echo 'export GITHUB_PACKAGES_TOKEN=$(gh auth token)' >> ~/.zshrc
echo '//npm.pkg.github.com/:_authToken=${GITHUB_PACKAGES_TOKEN}' >> ~/.npmrc
```

Without the CLI, create a personal access token (classic) with only the `read:packages` scope
(GitHub → your Settings → Developer settings → Personal access tokens → Tokens (classic); fine-grained
tokens don't work with GitHub Packages), save it as `GITHUB_PACKAGES_TOKEN` in your shell profile,
and add the same `~/.npmrc` line. Keep the single quotes, so the file holds the variable name, not
the token.

**CI and hosting** use one token each, written at build time:

- **GitHub Actions in the app's repo:** once the repo is added under each package's _Manage Actions
  access_, the workflow's own token works. Before installing:

  ```yaml
  - run: echo "//npm.pkg.github.com/:_authToken=${{ secrets.GITHUB_TOKEN }}" >> ~/.npmrc
  ```

  with `permissions: packages: read` on the job.

- **Vercel:** set an `NPM_RC` environment variable holding both lines with the token itself
  (`//npm.pkg.github.com/:_authToken=ghp_…`). Use a token from a shared bot account in the
  organisation, not a person's, so builds don't break when someone leaves.

Then:

```bash
pnpm add @wizdesign/ui @wizdesign/fonts @mui/material @emotion/react @emotion/styled
```

Fonts come from `@wizdesign/fonts`. It holds licensed files, so read
[packages/fonts/LICENSES.md](packages/fonts/LICENSES.md) before using it in a product: Recife
Text has a monthly page-view limit and may only load on WizCommerce's own domains.

```tsx
import "@wizdesign/fonts/fonts.css"; // once, at the app's entry point
import { WizThemeProvider, WizIcon } from "@wizdesign/ui";

<WizThemeProvider mode="light" density="desktop">
  <App />
</WizThemeProvider>;
```

Apps only ship the components they import. `@wizdesign/ui/WizButton` (any component folder,
plus `theme`) imports a single component, and `@wizdesign/icons/CheckIcon` a single icon; the root
import works too. Single-component and single-icon imports are ES modules only: `require()` (for
example Jest in CommonJS mode) gets the root `@wizdesign/ui`, which is one CommonJS bundle.
Icon props take a component, e.g. `iconLeft={PlusIcon}`, so a component ships only the icons
passed to it. `<WizIcon name="plus" />` is there for icons chosen at runtime (from data, say); it
includes every icon.

For Next.js, only the files with component code are marked `"use client"`: the components,
`WizThemeProvider`, `DensityProvider` and `useDensity`. Tokens, `createWizTheme`, the theme
helpers and the icons are not, so server components can read a token, build a theme or render an
icon as well as render components. The CommonJS bundle holds both kinds, so all of it is
`"use client"`. `pnpm check:use-client` checks this after a build.

Stock MUI inside the provider follows the tokens:

- **Spacing:** `theme.spacing()` stays MUI's 8 px unit, so `sx={{ p: 2 }}` is 16 px and MUI's own
  components keep their spacing. For Figma's `spacing/n`, use `wizSpace(n)`:
  `sx={{ p: wizSpace(4) }}` is spacing/4, 16 px. The scale is also on `theme.wiz.baseSpacing`.
- **Typography:** MUI's variants map onto Figma text styles by role, all in General Sans:

  | Variant                   | Figma style                      | Size/leading        |
  | ------------------------- | -------------------------------- | ------------------- |
  | `h1` / `h2` / `h3`        | Text/2XL, XL, LG/Semibold        | 24/40, 20/36, 18/28 |
  | `h4` / `h5` / `h6`        | Text/MD, SM, XS/Semibold         | 16/24, 14/20, 12/18 |
  | `subtitle1` / `subtitle2` | Text/SM/Semibold, Text/XS/Medium | 14/20, 12/18        |
  | `body1` / `body2`         | Text/MD/Regular, Text/SM/Regular | 16/24, 14/20        |
  | `button`                  | Text/SM/Medium                   | 14/20               |
  | `caption`                 | Text/XS/Regular                  | 12/18               |
  | `overline`                | Text/2XS/Caps                    | 10/16               |

  Recife is for display and navigation only, through the `Display/*` variants. Every Figma text
  style is a variant under its own name and renders a block element: `<p>` for `Text/*` and
  `Mono/*`, `<div>` for `Display/*` (set `component="h1"` and so on for headings), e.g.
  `<Typography variant="Text/SM/Medium">`.

- **Page text:** `CssBaseline` sets it to `body1`, 16/24. Use `variant="body2"` for 14 px text.
- **Dialog and card titles:** MUI's `DialogTitle` (h6 by default) uses Text/LG/Semibold, and
  `CardHeader` uses Text/MD/Semibold for the title and Text/SM/Regular for the subheader, so
  titles stay larger than the 16 px body text. Storybook's "Foundations/MUI components" shows
  stock MUI with the theme.
- Values are desktop for now; tablet and mobile follow.

Inside components, styles come only from tokens through the helpers:
`space(theme, density, "component/sm")`, `corner(theme, "md")`,
`textStyle(theme, "Text/SM/Medium", density)`, `focusRing(theme)`, `shadow(theme, "2")`,
`ease(theme, "background-color")`, `color(theme, "text/primary")`, `omitProps(...)`.
A raw hex value in component code fails lint.
