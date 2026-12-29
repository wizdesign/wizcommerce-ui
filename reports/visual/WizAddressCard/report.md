# WizAddressCard: Figma vs Storybook

2/2 variants match (pixelmatch threshold 0.1, anti-aliasing ignored, max 0.1% differing pixels).

| Variant | Result | Differing pixels | Figma size | Story size |
|---|---|---|---|---|
| Type=Contact | ✅ match | 10 (0.003%) | 842×344 | 842×344 |
| Type=Address | ✅ match | 25 (0.008%) | 842×376 | 842×376 |

## Notes

- Figma draws the card's 1 px border inside the frame, so the content sits 16 px from the outer
  edge. The card uses a CSS border with 15 px padding to match; with 16 px padding both variants
  were off by 1 px (2.4–3.0%).
- The edit button is WizButton Primary Inverse icon-only sm (square corners, as in the Figma
  instance's `shape/radius/none`).
