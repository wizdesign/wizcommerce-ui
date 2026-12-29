# Contributing

How to add or change a component, a token or an icon. Setup and commands are in the
[README](README.md#run-it); how components are built (hand-built or on MUI's behaviour) is in
[ADR 0001](docs/adr/0001-component-architecture.md).

## The rules that hold everywhere

- **Figma is the source.** A component, variant, token or icon exists in the Figma file before it
  exists in code, under the same name. If code needs something Figma doesn't have, ask design to
  add it rather than inventing it in code.
- **Tokens only.** Colours, spacing, radii, shadows, text styles and motion come from the theme
  helpers: `color()`, `space()`, `corner()`, `shadow()`, `textStyle()`, `ease()`, `focusRing()`.
  Lint fails on a raw hex colour in a component.
- **One icon per import.** Components import icons from their own entry
  (`@wizdesign/icons/CheckIcon`) and take icon props as components (`iconLeft={PlusIcon}`). Lint
  fails on importing icons from the `@wizdesign/icons` root.
- **Visual changes need design's sign-off.** CI fails on any changed Storybook story until
  Siddharth adds the `visual-change-approved` label. The label clears on every new push.
- **Anything a package ships needs a changeset** (`pnpm changeset`; see
  [.changeset/README.md](.changeset/README.md)). Stories, tests, CI and docs don't.

## Adding a component: the checklist

Copy this into the pull request and tick it off.

```md
- [ ] Figma: the component set is published, its doc page has an Accessibility section (06)
- [ ] Built per ADR 0001: native element, or MUI behaviour for popups, focus, item navigation
- [ ] `WizName.types.ts`: props named after Figma properties, each with a `Figma …` doc comment
- [ ] `WizName.tsx`: "use client", forwardRef, tokens only, works in light/dark and all densities
- [ ] `WizName.test.tsx`: keyboard and screen reader behaviour from the doc's section 06
- [ ] `WizName.stories.tsx`: a Playground story with click controls, plus usage stories
- [ ] `WizName.figma.tsx` + `pnpm variant-stories WizName`: one story per Figma variant
- [ ] `pnpm visual WizName`: every variant matches Figma, report committed
- [ ] Exported from `index.ts` and `src/index.ts`
- [ ] Changeset (minor: new component)
```

### 1. Start from Figma

Open the component set and its doc page. Note every component property (they become props), every
variant (they become stories and visual-diff cases), and the doc's **Accessibility** section (06):
the role, keyboard behaviour and what screen readers announce. That section is what the tests
check.

If the Figma component is unclear (a variant missing, a property doing two things, a token not
bound), raise it with design before building, and note it in the PR.

### 2. Files

Each component is a folder in `packages/ui/src/`, named after the Figma component:

```
WizName/
  WizName.types.ts          props, one doc comment per prop
  WizName.tsx               the component
  WizName.test.tsx          behaviour tests (Vitest + Testing Library)
  WizName.stories.tsx       Playground and usage stories
  WizName.figma.tsx         maps Figma variant properties to props (for the variant stories)
  WizName.figma.stories.tsx generated: one story per Figma variant
  index.ts                  export * from "./WizName"; export type * from "./WizName.types";
```

Add `export * from "./WizName";` to `packages/ui/src/index.ts`. The build finds the folder by
itself, so apps can import `@wizdesign/ui/WizName`.

### 3. API

- **Props follow Figma.** A Figma property becomes a prop with the same meaning, camel-cased
  (`Icon left` → `iconLeft`). Where the Figma name clashes with HTML (`Type` on a button), pick a
  clear name (`variant`) and say so in the doc comment. Every prop's comment starts with the Figma
  property it maps to: `/** Figma \`Size\`: 32 / 40 / 48 px. Default sm. */`.
- **Figma states that are interactions aren't props.** Hover, Pressed and Focus come from CSS;
  only states the app controls (Selected, Disabled, Error, Loading, Open) are props.
- **Extend the native element's attributes** (`ButtonHTMLAttributes<HTMLButtonElement>` and so
  on), forward the ref, and pass the rest through, so `onClick`, `aria-*` and `data-*` work.
- **Icons are components**, typed `WizIconComponent`. Never an icon name string.
- **Controlled values** use the native names (`checked`, `value`) plus an `on…Change` callback with
  the new value (`onCheckedChange(checked)`).
- Components built on MUI expose this Wiz API only, never MUI's props (ADR 0001, rule 3).

### 4. Styling

- `styled()` from `@mui/material/styles` with the token helpers. Size-dependent values come from a
  small table keyed by the `size` prop.
- Pass styling-only props through `omitProps(...)` so they don't reach the DOM.
- Read density with `useDensity()` where Figma's tokens differ by density.
- Check light and dark mode in Storybook's toolbar; never style for one mode only.
- Text uses `textStyle()`, which carries Figma's size, weight, line height and letter spacing for
  the density. Don't set font sizes by hand.

### 5. Tests

Test behaviour, not markup, with Testing Library queries by role and name:

- the role and accessible name (`getByRole("checkbox", { name: "In stock only" })`);
- keyboard: Tab reaches it (or doesn't, when the doc says so), Enter/Space/arrows/Escape do what
  section 06 says;
- the ARIA states the component sets (`aria-pressed`, `aria-checked`, `aria-expanded`,
  `aria-invalid`, `aria-disabled`);
- decorative parts are hidden from screen readers.

`packages/ui/src/robustness.test.tsx` renders components with prop values they don't know (as can
come from API data or plain JavaScript) and checks they fall back to the default instead of
crashing. Add the new component there if it has enumerated props (`size`, `variant`, `color`).

### 6. Stories

- **`Playground`**: every prop as a control. Controls are click controls (select, radio, switch),
  with readable choices from `choose()` in `_story/controls.ts`, never free-text boxes for a fixed
  set. `pnpm check:playgrounds` (with Storybook running) sets every option of every control and
  fails if one breaks.
- **Usage stories**: one or two real situations (a filter row, a product card), with real-looking
  labels.
- **Variant stories**: write `WizName.figma.tsx` (Figma variant properties → props, and which
  interaction state to force), then run `pnpm variant-stories WizName`. Don't edit the generated
  `WizName.figma.stories.tsx`.

### 7. Check against Figma

1. Export the component's variants from Figma at 2× (see
   [scripts/figma/README.md](scripts/figma/README.md)) into `design-data/figma-png/WizName/`.
2. With Storybook running, `pnpm visual WizName`. It writes `reports/visual/WizName/report.md`.
   Figma rounds auto-width text up to whole pixels, so what follows a label can sit a fraction of
   a pixel off. Differing pixels a horizontal shift of under 1 px explains are forgiven and listed
   in their own column (orange in the diff images); `--shift 0` turns that off. A shift of a whole
   pixel is still counted, so a padding, gap or border that's 1 px off fails.
3. Every variant should match. Where one can't (Figma draws something the browser can't), say why
   in the PR and in the report's notes, as `WizTooltip` does.

Commit the report and the PNGs.

### 8. Before opening the pull request

```bash
pnpm format && pnpm lint && pnpm typecheck && pnpm test
pnpm build && pnpm check:use-client && pnpm check:pack
pnpm changeset
```

CI runs all of these, builds Storybook, and compares every story with `main`. A new component only
adds stories, which doesn't fail the visual check; a change to an existing one does, until design
approves it.

## Changing tokens or icons

Never edit `packages/tokens/src/tokens.ts` or `packages/icons/src/generated/` by hand. Re-export
from Figma and regenerate:

- **Tokens:** after design publishes the library, re-export the variables and run `pnpm tokens`.
- **Icons:** re-export the icons, run `pnpm map-icons` (which icons Tabler draws) and `pnpm icons`.

Both steps are in [scripts/figma/README.md](scripts/figma/README.md). A renamed or removed token or
icon is a breaking change for apps: say so in the changeset, with an old → new table.

## Reviews

- Engineering reviews code, tests and the API.
- Design (Siddharth) reviews the visual diffs and adds `visual-change-approved`; nobody else adds
  that label.
- Merge with a merge commit once CI is green.
