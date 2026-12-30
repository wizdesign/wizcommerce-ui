# WizListItem: Figma vs Storybook

0/9 variants match (pixelmatch threshold 0.1, anti-aliasing ignored, max 0.1% differing pixels).

| Variant | Result | Differing pixels | Figma size | Story size |
|---|---|---|---|---|
| Format=Person, State=Default | ❌ differs | 389 (0.4%) | 760×128 | 760×128 |
| Format=Person, State=Hover | ❌ differs | 418 (0.43%) | 760×128 | 760×128 |
| Format=Person, State=Selected | ❌ differs | 417 (0.429%) | 760×128 | 760×128 |
| Format=Detail, State=Default | ❌ differs | 673 (0.651%) | 760×136 | 760×136 |
| Format=Detail, State=Hover | ❌ differs | 700 (0.677%) | 760×136 | 760×136 |
| Format=Detail, State=Selected | ❌ differs | 697 (0.674%) | 760×136 | 760×136 |
| Format=Status, State=Default | ❌ differs | 100 (0.164%) | 760×80 | 760×80 |
| Format=Status, State=Hover | ❌ differs | 100 (0.164%) | 760×80 | 760×80 |
| Format=Status, State=Selected | ❌ differs | 98 (0.161%) | 760×80 | 760×80 |

## Notes

- The three Default variants were exported from the Figma file itself (`exportAsync`): Figma's asset
  export service paints a dark `#444` background behind frames with no fill.
- Every miss is Figma rounding text boxes to whole pixels: the badge label, the subtitle after the
  inline badge, and the right-aligned tag and date (drawn about 1 px further right, and 0.5 px lower
  because Figma centres the 41 px tag-and-date column at y = 13.5). Size, colours, padding, gaps and
  fills all line up.
- With the sub-pixel check from PR #46 (horizontal shifts up to 1 px forgiven), Person and Status
  match on all 6 variants (0.002–0.035%); Detail is at 0.13–0.16% from the half-pixel vertical
  offset of the tag and date.
