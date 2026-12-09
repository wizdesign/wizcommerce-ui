# Phase 1 (foundations): report for Toshib

**Date:** 3 Dec 2026 · **Status:** done. Phase 2 (atoms) is next.

## What's done

- **Tokens come straight from Figma.** A script reads the variables from the file and generates
  the code version, so nobody types a token value by hand. Re-running it picks up your changes.
  - 85 semantic colours in Light and Dark (beta)
  - spacing, radius and grid for Desktop, Tablet and Mobile
  - 44 text styles
  - 6 elevations
  - 15 motion tokens
- **Theme.** One provider sets colour mode (light / dark) and density (desktop / tablet /
  mobile). A component's own `layout="mobile"` prop overrides the density around it, as the
  brief describes. Components get small helpers for spacing, radius, text styles, focus ring,
  shadows and transitions. A raw hex colour in component code now fails the lint check.
- **All 236 icons** from the Iconography page are React components, including the new `stop`.
  They draw in `currentColor`, so they take the colour of the text around them. Brand marks
  (WizPilot, Slack, iMessage, Email) keep their own colours.
- **Storybook** has a toolbar for mode and density, and four reference pages: Colours,
  Typography, Spacing & radius, Elevation & motion, plus a searchable icon page.
- **Visual-diff script.** It screenshots each story at 2× and compares it pixel by pixel with
  Figma's 2× export. First real run, on the icons: **235 of 236 match Figma.**
  Report: [reports/visual/Icons/report.md](../../reports/visual/Icons/report.md).
- TypeScript strict with 0 errors; lint, tests (10) and formatting all pass; the library builds.

## Things in Figma to look at (flagged, not changed)

1. **Two text styles are called "Text/2XS/Semibold".** One is really Medium in normal case; the
   other is Semibold in UPPER case. In code the second one is "Text/2XS/Semibold (2)" for now.
   Which name should each one have?
2. **Display styles render a different weight from their weight variable.**
   - Display/XL/Medium, Display/MD/Semibold, Display/SM/Semibold and Display/XS/Medium all
     render Regular, though their variable says Medium.
   - Display/LG/Regular, Display/MD/Regular and Display/SM/Regular say Light but render Regular.
   - Code follows what Figma renders.
3. **Text/2XS descriptions** say "Text/2XS/Light … General Sans Light" on the Regular, Medium and
   Semibold styles. Text/3XL/Medium and /Semibold also describe themselves as Regular.
4. **Icon naming.** 47 icon layer names had to be tidied for code:
   - "Scan Barcode" → `scan-barcode`
   - "world-www 1" → `world-www`
   - "cureency-dollar" kept its typo
   - one icon is just called "Frame"
     Renaming them in Figma would keep the two in step.
5. **pause and stop** are drawn in `icon/secondary`; every other icon uses `icon/primary`. In code
   all icons take the surrounding colour, so this only matters if it was intentional.
6. **WizMobileCart** sits on the Iconography page but is a floating button with a drop shadow.
   The shadow has the same values as `elevation/4` but isn't linked to it. In code it's drawn
   without the shadow; the shadow belongs to whatever component uses it.
7. **Raw colours on brand marks.** The WizPilot gradient, Slack, iMessage and Email use raw
   colours, not tokens. That's expected for third-party logos; I'm noting it for the WizPilot mark.

## Notes on matching

Ten icons differ from Figma by 1–2 pixels where two strokes meet. That comes from Chrome and
Figma smoothing edges differently, not from the shape. The diff allows up to 0.1% of pixels for
this and always reports the exact count.

## Decisions I need from you

1. The two "Text/2XS/Semibold" styles: what should each be called?
2. **Scrollbar** is marked "Need review" in Figma. Should I skip it in Phase 2?

## Next

Phase 2, atoms, in batches. For each component: read the component and its Docs v2 frame, write
the API and component, add one story per Figma variant, diff against Figma until clean, then
check keyboard and screen-reader behaviour. I'll report after each batch.
