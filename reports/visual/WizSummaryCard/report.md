# WizSummaryCard: Figma vs Storybook

0/1 variants match (pixelmatch threshold 0.1, anti-aliasing ignored, max 0.1% differing pixels).

| Variant | Result | Differing pixels | Figma size | Story size |
|---|---|---|---|---|
| Default | ❌ differs | 4325 (1.659%) | 758×344 | 758×344 |

## Notes

- Figma is one component with no variants; the comparison uses its default (every part on).
- Nearly all of the 1.66% is the big value "₹202.4K": it is 120.3 px wide in the browser and 118 px in Figma, with the same style (Recife Text Book 32/40, −0.5 px). Figma draws with the desktop Recife Text, the browser with the licensed web WOFF2, and their glyph widths differ slightly, so the value starts 2 px further left and the badge sits 1 px right. The title, legend and footer line up.
- With the sub-pixel check from #46 it is 1.06%, still from the value.
- Unlike WizAddressCard, Figma counts this card's 1 px border outside its 16 px padding (content starts at 17 px), so the CSS padding is a full 16 px.
