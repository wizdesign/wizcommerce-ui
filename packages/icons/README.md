# @wizdesign/icons

The WizCommerce design system's 227 icons as React components. `@wizdesign/ui` re-exports all of
it. Depends on React and `@tabler/icons-react`.

Figma's Iconography page uses Tabler's names, and most of it is drawn by
[Tabler](https://tabler.io/icons): 185 icons are exact copies of a Tabler outline icon and wrap it.
The other 42 are drawn from Figma: Wiz and brand marks, and icons Tabler doesn't have or draws
differently. One of those moves to Tabler when Figma's drawing becomes an exact copy, or when
design approves Tabler's drawing (`APPROVED` in `scripts/map-tabler-icons.ts`). Icons the
designers retired (`deprecated/…` in Figma) get no component.
`design-data/tabler-map.json` lists which is which.

Don't edit `src/generated/` by hand. `pnpm icons` regenerates it from
`design-data/figma-icons.json` and `design-data/tabler-map.json`; `pnpm map-icons` rebuilds the
map when the Figma icons or the Tabler version change. The map records a fingerprint of each Figma
drawing, so `pnpm icons` stops if an icon has been redrawn since, until `pnpm map-icons` has
checked it against Tabler again.

```tsx
import { CheckIcon } from "@wizdesign/icons/CheckIcon"; // ships one icon
import { WizIcon } from "@wizdesign/icons";

<CheckIcon size={16} />
<CheckIcon title="Saved" /> // a title makes it an image with that label; without one it's hidden from screen readers
<WizIcon name={item.icon} /> // looks the name up at runtime, so it ships every icon
```

Components take icons as components, e.g. `<WizButton iconLeft={PlusIcon} />`, so an app ships
only the icons it uses.

Every icon draws in `currentColor`, so it takes the surrounding text colour, and keeps a 1.5 px
stroke at every size, as in Figma. Give `size` in px (`16`, `"16px"`) for that: with other units,
such as `"1em"`, Tabler-drawn icons keep a stroke proportional to their size instead. Icons have no `"use client"`, so React Server Components can
render them.

Any other Tabler icon can join the set with the same look:

```tsx
import IconRocket from "@tabler/icons-react/icons/IconRocket";
import { fromTabler } from "@wizdesign/icons";

export const RocketIcon = fromTabler("rocket", IconRocket);
```

Import Tabler's file for the icon, as above, not `{ IconRocket } from "@tabler/icons-react"`: the
package root re-exports all of Tabler's icons, which a dev server such as Vite loads in full. The
generated icons do the same.

Single-icon entries (`@wizdesign/icons/CheckIcon`) are ES modules only. `require()` gets the root
`@wizdesign/icons`.
