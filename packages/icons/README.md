# @wizdesign/icons

The WizCommerce design system's 236 icons as React components, generated from the Figma file.
Depends only on React. `@wizdesign/ui` re-exports all of it.

Don't edit `src/generated/` by hand: `pnpm icons` regenerates it from `design-data/figma-icons.json`.

```tsx
import { CheckIcon } from "@wizdesign/icons/CheckIcon"; // ships one icon
import { WizIcon } from "@wizdesign/icons";

<CheckIcon size={16} />
<CheckIcon title="Saved" /> // a title makes it an image with that label; without one it's hidden from screen readers
<WizIcon name="check" /> // looks the name up at runtime, so it ships every icon
```

Icons draw in `currentColor`, so they take the surrounding text colour. They have no
`"use client"`, so React Server Components can render them.

Single-icon entries (`@wizdesign/icons/CheckIcon`) are ES modules only. `require()` gets the root
`@wizdesign/icons`.
