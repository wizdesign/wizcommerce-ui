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
| WizTooltip     | 3              | 0/3 ⚠️      | Same size and text position as Figma; see below                                                  |

**Keyboard and screen readers:** checked with automated tests for every component.

- The tooltip opens on keyboard focus and closes with Escape.
- On icon-only buttons the tooltip becomes the button's name and isn't read a second time.
- The progress bar reports its value.
- The divider, stepper dot and status icon are hidden from screen readers when they're
  decoration, as each doc's section 06 says.

**Fonts:** Storybook uses the fonts installed on this Mac (the same files Figma renders with).
The web copy of General Sans is spaced slightly differently.

### Why WizTooltip doesn't match

- **md and lg:** same size, padding and text position as Figma. About 1.5% of pixels differ, only
  at the soft edges of the letters. That's how Chrome and Figma each smooth text, which code
  can't change.
- **sm (12px text):** the text sits 1px higher in Chrome than in Figma, with the same font, size
  and width. The two programs round the text baseline differently at this size; 14px and 16px
  text line up exactly. I haven't hidden this with a per-size nudge.

### Fixed in Figma (3 Dec 2026, at Toshib's request)

| Component                        | Change                                             | Before → after                                                             |
| -------------------------------- | -------------------------------------------------- | -------------------------------------------------------------------------- |
| WizTooltip Size=lg               | Width set to Hug                                   | Fill 142px (15px padding) → Hug 144px (16px padding)                       |
| WizTooltip, all sizes            | Padding bound to component spacing tokens          | `spacing/1–4` → `spacing/component/xs–lg` (same values)                    |
| WizKeyValueRow                   | Padding and gap bound to component spacing tokens  | `spacing/2`, `spacing/4` → `spacing/component/sm`, `/lg`                   |
| WizProgressBar Size=sm           | Right padding set so sm shows the same value as lg | Default 25 → 21.5, Warning 94 → 80.63, Critical 12 → 6.72, Brand 22 → 21.5 |
| WizStatusIcon docs + description | Loading track token corrected                      | `tonal/pressed` → `primary/bg` (4 places); arc contrast 4.44 → 4.99 : 1    |

Nothing else in the file was changed. Figma's version history has the state before these edits.
The code was updated to match, and batch 1 was re-checked.

### Still open in Figma

- **WizKeyValueRow** has no Docs v2 frame, and its only property is a placeholder
  ("Property 1 = Default"). Writing its doc is a bigger job; tell me if you want me to.
- **The Changelog tables** in the WizTooltip, WizProgressBar and WizStatusIcon docs don't mention
  today's fixes yet.

## Text now sits exactly where Figma puts it (all batches)

Chrome rounds a font's top and bottom heights to whole pixels before placing text in its line;
Figma doesn't. With General Sans that put 12px text (Text/XS) 1px higher than in Figma.
`fonts.css` now sets General Sans's descent to 20.5% of the font size. That one setting puts every
General Sans text style on Figma's baseline, Desktop and Mobile. Line heights and box sizes are
unchanged. Safari ignores the setting, so on Safari 12px text may still sit 1px high.

## Batch 2: done (3 Dec 2026)

| Component     | Figma variants | Same size and layout as Figma | Pixel-identical | Largest difference                           |
| ------------- | -------------- | ----------------------------- | --------------- | -------------------------------------------- |
| WizGraphLines | 12             | 12/12                         | 12/12 ✅        | —                                            |
| WizWaveform   | 2              | 2/2                           | 2/2 ✅          | —                                            |
| WizUsageMeter | 3              | 3/3                           | 0/3             | 0.2% (letter edges)                          |
| WizAvatar     | 28             | 28/28                         | 5/28            | 1.6% (photo scaling, icon edges)             |
| WizCardBrand  | 4              | 4/4                           | 2/4             | 1.3% (logo image scaling)                    |
| WizBadge      | 148            | 148/148                       | 31/148          | 3.0% (letter and outline edges; median 0.3%) |

Batch 1 after the font fix: Divider, KeyValueRow, ProgressBar, StatusIcon and StepperDot are
pixel-identical. WizTooltip matches in size and layout and differs by 0.3–1.6% at letter edges.

**What's left is smoothing only.** Every variant has the same size, spacing, colours and text
position as Figma. The differing pixels are the soft edges of letters, outlines and scaled
images, where Chrome and Figma blend pixels slightly differently. Each component's report has
the diff images: `reports/visual/<Component>/diff/`.

**Keyboard and screen readers** (tests for each doc's section 06):

- **WizBadge** reads as plain text. The dot and info icon are hidden from screen readers. With an
  info tooltip, the whole badge becomes focusable, shows the focus ring, and the tooltip describes it.
- **WizAvatar** is named by the person's name, or hidden when the name is written beside it.
  If the photo fails to load, it shows the initials instead.
- **WizUsageMeter** is a `meter` that reads "6,480 of 6,000 plan credits used. Over plan. Cap 7,200."
- **WizCardBrand** names the network in the logo's alt text.
- **WizGraphLines** and **WizWaveform** are decorative and hidden from screen readers.

**Storybook:** stories now use the library's own components. For example, the tooltip opens from
a WizBadge's info icon, and the divider separates WizKeyValueRow groups, as in the Figma docs.
The icon-only tooltip story will switch to WizButton once WizButton is built.

### Figma issues in batch 2 (flagged, not changed)

1. **WizBadge, Squared:** on every colour except Neutral, the info icon isn't connected to the
   Info Icon property, so it always shows. I tried to fix this in Figma but the edit was blocked:
   your earlier approval covered the batch 1 fixes only. **Approve it and I'll connect them.**
   Until then the stories reproduce what Figma shows.
2. **WizBadge doc vs component:**
   - The doc says Info Icon is on by default; the component has it off.
   - The doc's spec table gives Filled with indicator a Semibold label; the component uses Medium
     (Inline uses Semibold).
   - Code follows the component.
3. **WizBadge colours:** Outlined and Inline Purple use `secondary/main` for the label, where every
   other colour uses its `*/text` token.
4. **WizUsageMeter:** the plan "used" fill is `primary/dark` in the component, but the doc says
   `primary/main`. Code follows the component (`primary/dark` also has better contrast).
5. **Raw spacing tokens:** WizBadge and WizUsageMeter bind the raw `spacing/1–2`. Code uses
   `spacing/component/*`, which has the same values.
6. **Graph Lines** isn't named with the Wiz prefix (code calls it WizGraphLines). Its doc is the
   old format, describes 9 numbered variants, and is out of date with today's Trend × Tone set.
7. **WizCardBrand** has no Docs v2 frame. The Visa, Mastercard and RuPay logos are small PNG
   images, not vectors. Vector logos would stay sharp at any size.
8. **WizAvatar doc** says to show a tooltip with the name "on hover and on focus" but also that
   the avatar "isn't focusable". In code it isn't focusable; wrap it in a button when it does
   something.

## Next

Batch 3: WizButton, WizNavIconButton, WizActionChip, WizCheckbox, WizRadio, WizSwitch.
