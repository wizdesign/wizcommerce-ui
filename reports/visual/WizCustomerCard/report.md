# WizCustomerCard: Figma vs Storybook

0/1 variants match (pixelmatch threshold 0.1, anti-aliasing ignored, max 0.1% differing pixels).

| Variant | Result | Differing pixels | Figma size | Story size |
|---|---|---|---|---|
| Default | ❌ differs | 1317 (0.677%) | 760×256 | 760×256 |

## Notes

- Figma is one component with no variants; the comparison uses its default (every part on).
- The remaining 0.68% is sub-pixel: Figma rounds "Brass House Traders" up to 135 px, so the badge and Cart chip sit about 1 px left in the browser, and the stats text drifts by under a pixel. The cart icon's strokes also differ slightly (Tabler's cart vs Figma's drawing). With the sub-pixel check from #46 it matches (45 differing pixels, 0.023%, mostly the cart icon).
- Figma's View link is 18 px tall; WizButton's tertiary is 24 px for the target size, so the card pulls it 3 px into the bottom padding and the label lands where Figma draws it.
