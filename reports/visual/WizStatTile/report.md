# WizStatTile: Figma vs Storybook

2/3 variants match (pixelmatch threshold 0.1, anti-aliasing ignored, max 0.1% differing pixels).

| Variant | Result | Differing pixels | Figma size | Story size |
|---|---|---|---|---|
| Status=Success | ❌ size differs | 0 (100%) | 237×208 | 238×208 |
| Status=Warning | ✅ match | 1 (0.003%) | 164×208 | 164×208 |
| Status=Error | ✅ match | 1 (0.003%) | 164×208 | 164×208 |

## Notes

- Status=Success is a fixed 118.22 px wide in Figma. The story renders it at exactly 118.22 px, but the comparison script rounds the width up before doubling (119 → 238 px) while Figma doubles first (236.44 → 237 px), so the sizes differ by one column. Cropped to Figma's 237 px it differs by 0.42%, all on the right border, which falls on a fractional pixel; left of the border (first 230 px) it differs by 0.01%.
- Warning and Error (82 px, FILL in Figma) match.
