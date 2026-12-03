# Phase 2 (atoms): report for Toshib

Updated after each batch. Every component is checked against Figma by screenshotting its
Storybook story at 2× and comparing it pixel by pixel with Figma's own 2× export of the same
variant. Per-component results are in `reports/visual/<Component>/report.md`.

## Batch 1: done (3 Dec 2026)

| Component      | Figma variants | Match Figma | Notes                                                                                            |
| -------------- | -------------- | ----------- | ------------------------------------------------------------------------------------------------ |
| WizDivider     | 2              | 2/2 ✅      |                                                                                                  |
| WizKeyValueRow | 1              | 1/1 ✅      | Rows are a label/value pair; put them in a list so screen readers read each label with its value |
| WizProgressBar | 8              | 8/8 ✅      |                                                                                                  |
| WizStatusIcon  | 3              | 3/3 ✅      | Loading spins in the product; stays still for people who turn motion off                         |
| WizStepperDot  | 6              | 6/6 ✅      |                                                                                                  |
| WizTooltip     | 3              | 0/3 ⚠️      | Right size and font; see below                                                                   |

**Keyboard and screen readers:** checked with automated tests for every component.

- The tooltip opens on keyboard focus and closes with Escape.
- On icon-only buttons the tooltip becomes the button's name and isn't read a second time.
- The progress bar reports its value.
- The divider, stepper dot and status icon are hidden from screen readers when they're
  decoration, as each doc's section 06 says.

**What made text match exactly:** Storybook now uses the fonts installed on this Mac (the same
files Figma renders with). The web copy of General Sans is spaced slightly differently.

### Why WizTooltip doesn't match

- **sm (12px text):** the text sits 1px higher in Chrome than in Figma. Same font, size and
  width. The two programs round the text baseline differently at this size; 14px text lines up
  exactly. I haven't hidden this with a per-size nudge.
- **lg:** Figma's lg variant is 142px wide, but its text plus 16px padding needs 144px.
  - The variant is set to Fill width instead of Hug, so Figma squeezes the padding to 15px.
  - The code keeps the 16px padding from the doc.
  - This is a Figma issue to fix (set Size=lg to Hug).

### Figma issues found (flagged, not changed)

1. **WizTooltip Size=lg** is Fill width, not Hug; its padding comes out as 15px, not 16px.
2. **WizStatusIcon:** the Loading track is filled with `primary/bg`, but the doc says
   `tonal/pressed`, which isn't a token. Code follows the component (`primary/bg`).
3. **WizProgressBar values don't agree between sizes.**
   - Default shows 90% at lg but 88% at sm; Warning 62.5% vs 56%; Brand 90% vs 90%.
   - The doc says the value is the same on all 8 variants.
   - The stories reproduce Figma exactly; in code the value is just a number.
4. **Raw spacing tokens.** WizTooltip and WizKeyValueRow bind the raw `spacing/1–4` scale.
   The brief says components should use `spacing/component/*`. Code uses those, which have the
   same values.
5. **WizKeyValueRow** has no Docs v2 frame, and its only property is a placeholder
   ("Property 1 = Default").

## Next

Batch 2: WizAvatar, WizBadge, WizCardBrand, Graph Lines, WizWaveform, WizUsageMeter.
