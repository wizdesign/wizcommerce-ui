# WizPaymentMethod: Figma vs Storybook

0/2 variants match (pixelmatch threshold 0.1, anti-aliasing ignored, max 0.1% differing pixels).

| Variant | Result | Differing pixels | Figma size | Story size |
|---|---|---|---|---|
| State=Default | ❌ differs | 63 (0.104%) | 760×80 | 760×80 |
| State=Selected | ❌ differs | 62 (0.102%) | 760×80 | 760×80 |

## Notes

- Both variants are 0.10% off, just over the 0.1% line: anti-aliasing on the digits and the
  edge of the Visa logo image. With the sub-pixel check from #46 both match (0.069%).
- Figma draws the 1 px border inside the frame, so the row uses a CSS border with 7 · 15 px
  padding to keep Figma's 8 · 16 inside it.
