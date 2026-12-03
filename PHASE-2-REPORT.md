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
| WizBadge      | 148            | 148/148                       | 43/148          | 3.0% (letter and outline edges; median 0.2%) |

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

1. **WizBadge, Squared (fixed in Figma at Toshib's request):** the info icon on 28 Squared
   variants wasn't connected to the Info Icon property, so it always showed. It now follows the
   property and is hidden by default, like the Rounded variants.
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

## Batch 3: done (3 Dec 2026)

| Component        | Figma variants | Same size and layout as Figma | Pixel-identical | Largest difference                        |
| ---------------- | -------------- | ----------------------------- | --------------- | ----------------------------------------- |
| WizCheckbox      | 64             | 64/64                         | 64/64 ✅        | —                                         |
| WizRadio         | 22             | 22/22                         | 22/22 ✅        | —                                         |
| WizSwitch        | 20             | 20/20                         | 20/20 ✅        | —                                         |
| WizNavIconButton | 8              | 8/8                           | 8/8 ✅          | —                                         |
| WizButton        | 324            | 324/324                       | 262/324         | 3.2% (letter and ring edges; median 0.2%) |
| WizActionChip    | 126            | 126/126                       | 32/126          | 1.6% (letter and shadow edges)            |

Hover, pressed and focus are real CSS states in code. The stories force them on so each Figma
state can be compared exactly.

**Keyboard and screen readers** (tests for each doc's section 06):

- **WizButton** is a native button: Tab focuses it, Enter and Space activate it.
  - Loading sets aria-busy, keeps the label as its name, keeps its width and ignores clicks.
  - Icon-only buttons need an aria-label.
- **WizCheckbox, WizRadio and WizSwitch** are real form inputs drawn in Figma's style.
  - Space toggles them; arrow keys move between radios in a group.
  - Indeterminate and error are announced. The switch is announced as a switch.
- **WizActionChip** says when its panel is open (aria-expanded). Icon-only chips are named by
  their label.
- **WizNavIconButton** says when it's on (aria-pressed).
- **The focus ring** is Figma's: 2px `border/focus`, 2px outside the control, keyboard focus only.

**Storybook:** the tooltip's icon-only story now uses an icon-only WizButton, and the action chip
story shows an icon-only chip with its tooltip.

### Figma issues in batch 3 (flagged, not changed)

1. **WizButton docs:**
   - Tertiary Pressed is documented as `tonal/pressed`, which isn't a token. The component uses
     `primary/bg`, the same as Hover, so Hover and Pressed look identical. Code follows the
     component.
   - The doc says Icon only is for Primary, Secondary, Tertiary and Error, but the set also has
     WizPilot icon-only variants (a filled purple square). Code supports them.
   - WizPilot Ask and Summarize have a gradient border in the doc, but it's switched off in the
     component.
2. **WizNavIconButton:** its description talks about borders and a primary-coloured active state
   that the component doesn't have (only Active has a `border/bold` outline). It has no Docs v2
   frame.
3. **WizCheckbox "On colour"** is marked "Design only" in its doc (a circle behind the box for
   coloured backgrounds). It isn't in code; tell me if product needs it.
4. **Raw value:** WizButton's 90px minimum width isn't bound to a token (there's no width token
   for it). Code uses 90px as drawn.

## Storybook Playgrounds fixed (3 Dec 2026)

Toshib found that Playground controls showed free text where they should offer a choice, and a
wrong value crashed the component.

- **Controls:** every option prop (size, variant, colour, icon…) is now a dropdown or radio
  buttons. Each Playground lists only the component's own props.
- **Crashes:** components now fall back to their default when given a value they don't know
  (e.g. from data in a product app), instead of crashing the page.
- **Every control is set by clicking.** Text props get a dropdown of realistic sample values from
  the Figma designs, numbers get sliders, the swatch colour gets a colour picker, and photos get
  a "sample / none / broken link" choice. Screen-reader names that follow from other controls
  (the date's full name, the size in words) are worked out automatically and not shown.
- **New check:** `pnpm check:playgrounds` opens every Playground and sets every option of every
  control. It fails if any control is a text, number or code box, if a prop isn't read from
  the component's types, or if a fixed-value prop has no dropdown. Now: 28 Playgrounds,
  2,053 values, 0 errors (50 dropdowns, 42 switches, 34 radio groups, 5 sliders, 1 colour picker).

## Batch 4: 10 of 11 done (3 Dec 2026)

| Component         | Figma variants | Same size and layout | Pixel-identical | Largest difference                                          |
| ----------------- | -------------- | -------------------- | --------------- | ----------------------------------------------------------- |
| WizFilterTabItem  | 5              | 5/5                  | 5/5 ✅          | —                                                           |
| WizWeekDay        | 7              | 7/7                  | 7/7 ✅          | —                                                           |
| WizCalendarDay    | 11             | 11/11                | 11/11 ✅        | —                                                           |
| WizCategoryPill   | 24             | 24/24                | 8/24            | 0.3% (letter edges)                                         |
| WizTreeNode       | 36             | 36/36                | 9/36            | 1.6% (circle edges)                                         |
| WizVariantSwatch  | 36             | 36/36                | 12/36           | 3.4% (photo scaling)                                        |
| WizSizePill       | 7              | 7/7                  | 0/7             | 3.6%: the ′ (prime) character, see issue 3                  |
| WizFilterDropdown | 42             | 42/42                | 11/42           | 3.8%; Open has no menu yet, see below                       |
| WizTab            | 42             | 42/42                | 12/42           | 7.7% (segment-icon glyph size, see issue 6)                 |
| WizModeSwitch     | 20             | 20/20                | 10/20           | 16.5%: Figma's Order + Light variants disagree, see issue 5 |

**Still to build:** WizImage (162 variants of sample product photos). It needs its own photo
extraction, so it's a separate small step.

**Keyboard and screen readers** (each doc's section 06, all tested):

- **WizCategoryPill** is a toggle (aria-pressed), or a radio inside a radiogroup. The remove (×)
  is its own button, "Remove {label}".
- **WizSizePill** is a radio named in words ("8 by 10 feet"); sold out adds ", sold out" and
  aria-disabled.
- **WizFilterTabItem** is a vertical tab whose name says "Category, 3 applied".
- **WizTreeNode** is a treeitem with level, expanded and checked (true, false, mixed): Right opens,
  Left closes, Space checks.
- **WizFilterDropdown** is a menu button (aria-haspopup, aria-expanded).
- **WizTab** is a tab; only the selected tab is in the Tab order; badges are read ("Quotes, 3 new").
- **WizModeSwitch** is a switch always named "Select mode".
- **WizWeekDay** is a listbox option named by the full date; today is aria-current.
- **WizCalendarDay** is a grid cell named by the full date; a range selects every day in it.
- **WizVariantSwatch** is a radio named by the option even when its label is hidden; sold-out
  swatches stay focusable but can't be chosen.

Moving between items with the arrow keys belongs to the group around them. Those groups are
Phase 3 molecules (WeekStrip, Filter Tree, Variant Bar, the date picker…).

### Not buildable from atoms yet

- **WizFilterDropdown State=Open** draws a WizDropdownMenu below the trigger. The menu is a Phase 3
  molecule, so in code the trigger takes any menu in a `menu` slot. Until then the Open stories
  show the trigger only, and its border and chevron change are checked.

### Figma issues in batch 4 (flagged, not changed)

1. **Focus rings vs docs:** WizCategoryPill's and WizFilterTabItem's docs say the ring is
   "inside", but the components draw it 4px outside like every other component. Code follows
   the components.
2. **Descriptions out of date:**
   - WizWeekDay says radius 12 and Today = `primary/bg` + `primary/dark`; the component uses
     radius 4 and a 1px `primary/main` ring.
   - WizModeSwitch says height 32 (118 / 121 wide); the variants are 36 tall (120 / 123 wide).
   - WizFilterTabItem says the selected bar is `text/primary`; it's `background/bold` (fixed
     earlier).
   - Code follows the components.
3. **The ′ (prime) in size labels** (23′ × 23′) isn't in General Sans. Figma and Chrome each
   borrow it from a different font, so it looks slightly different. Consider writing sizes as
   "23 ft × 23 ft", or adding the glyph to the font.
4. **WizTreeNode toggle:** the plus fills the 14px circle, but the minus is a 12px line inside an
   8px frame (it overflows). Code draws both as Figma shows them.
5. **WizModeSwitch, Order + Light:**
   - Hover is 32px tall where every other variant is 36.
   - Hover, Pressed and Focus add a `success/light` outline that Default and every Select variant
     don't have.
   - Code uses one consistent look.
6. **WizTab Segment - icon:** the Active variant shows a different icon (grid-view) from the
   others (list-view), and its glyph is drawn larger than its 20px frame. In code the icon is a
   prop.
7. **Text/2XS/Semibold:** WizTab's badge uses the second (UPPER, true Semibold) of the two styles
   with this name, so the code uses that one. The duplicate name is still worth fixing.

## Next

WizImage (last atom), then Phase 3 molecules. Scrollbar is marked "Need review" in Figma and is
waiting for your decision.
