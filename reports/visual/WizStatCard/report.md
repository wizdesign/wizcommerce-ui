# WizStatCard: Figma vs Storybook

0/15 variants match (pixelmatch threshold 0.1, anti-aliasing ignored, max 0.1% differing pixels).

| Variant | Result | Differing pixels | Figma size | Story size |
|---|---|---|---|---|
| Color=Success, State=Default | ❌ differs | 1343 (1.076%) | 520×240 | 520×240 |
| Color=Warning, State=Default | ❌ differs | 1343 (1.076%) | 520×240 | 520×240 |
| Color=Info, State=Default | ❌ differs | 1343 (1.076%) | 520×240 | 520×240 |
| Color=Primary, State=Default | ❌ differs | 1345 (1.078%) | 520×240 | 520×240 |
| Color=Secondary, State=Default | ❌ differs | 1344 (1.077%) | 520×240 | 520×240 |
| Color=Success, State=Hover | ❌ differs | 1343 (1.076%) | 520×240 | 520×240 |
| Color=Warning, State=Hover | ❌ differs | 1343 (1.076%) | 520×240 | 520×240 |
| Color=Info, State=Hover | ❌ differs | 1343 (1.076%) | 520×240 | 520×240 |
| Color=Primary, State=Hover | ❌ differs | 1345 (1.078%) | 520×240 | 520×240 |
| Color=Secondary, State=Hover | ❌ differs | 1344 (1.077%) | 520×240 | 520×240 |
| Color=Success, State=Focus | ❌ differs | 1343 (0.979%) | 536×256 | 536×256 |
| Color=Warning, State=Focus | ❌ differs | 1343 (0.979%) | 536×256 | 536×256 |
| Color=Info, State=Focus | ❌ differs | 1343 (0.979%) | 536×256 | 536×256 |
| Color=Primary, State=Focus | ❌ differs | 1345 (0.98%) | 536×256 | 536×256 |
| Color=Secondary, State=Focus | ❌ differs | 1344 (0.979%) | 536×256 | 536×256 |

## Notes

- Every variant misses by the same ~1,343 pixels, and 1,342 of them are in the value "₹4.24L". The label, icon tile, chevron, border, Hover fill and Focus ring all match pixel for pixel.
- Every box sits where Figma puts it (header 228×36 at 16,16; label at 60,22; value 228×36 at 16,68), with the same style (Recife Text Regular 24/36, −0.5 px). The glyphs differ because Figma renders the desktop Recife Text and the browser the licensed web WOFF2, the same cause as WizSummaryCard.
- With the sub-pixel check from #46 it is still 0.87%: the glyphs are more than 1 px apart.
