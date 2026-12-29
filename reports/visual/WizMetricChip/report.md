# WizMetricChip: Figma vs Storybook

24/24 variants match (pixelmatch threshold 0.1, anti-aliasing ignored, max 0.1% differing pixels).

| Variant | Result | Differing pixels | Figma size | Story size |
|---|---|---|---|---|
| State=Inactive, Trend=Up, Interaction=Default | ✅ match | 8 (0.007%) | 442×260 | 442×260 |
| State=Inactive, Trend=Up, Interaction=Hover | ✅ match | 4 (0.003%) | 442×260 | 442×260 |
| State=Inactive, Trend=Up, Interaction=Focus | ✅ match | 8 (0.006%) | 456×274 | 456×274 |
| State=Inactive, Trend=Down, Interaction=Default | ✅ match | 59 (0.051%) | 442×260 | 442×260 |
| State=Inactive, Trend=Down, Interaction=Hover | ✅ match | 56 (0.049%) | 442×260 | 442×260 |
| State=Inactive, Trend=Down, Interaction=Focus | ✅ match | 59 (0.047%) | 456×274 | 456×274 |
| State=Inactive, Trend=Neutral, Interaction=Default | ✅ match | 6 (0.005%) | 442×260 | 442×260 |
| State=Inactive, Trend=Neutral, Interaction=Hover | ✅ match | 3 (0.003%) | 442×260 | 442×260 |
| State=Inactive, Trend=Neutral, Interaction=Focus | ✅ match | 6 (0.005%) | 456×274 | 456×274 |
| State=Inactive, Trend=Warning, Interaction=Default | ✅ match | 6 (0.005%) | 442×260 | 442×260 |
| State=Inactive, Trend=Warning, Interaction=Hover | ✅ match | 4 (0.003%) | 442×260 | 442×260 |
| State=Inactive, Trend=Warning, Interaction=Focus | ✅ match | 6 (0.005%) | 456×274 | 456×274 |
| State=Active, Trend=Up, Interaction=Default | ✅ match | 2 (0.002%) | 442×260 | 442×260 |
| State=Active, Trend=Up, Interaction=Hover | ✅ match | 2 (0.002%) | 442×260 | 442×260 |
| State=Active, Trend=Up, Interaction=Focus | ✅ match | 2 (0.002%) | 456×274 | 456×274 |
| State=Active, Trend=Down, Interaction=Default | ✅ match | 55 (0.048%) | 442×260 | 442×260 |
| State=Active, Trend=Down, Interaction=Hover | ✅ match | 54 (0.047%) | 442×260 | 442×260 |
| State=Active, Trend=Down, Interaction=Focus | ✅ match | 55 (0.044%) | 456×274 | 456×274 |
| State=Active, Trend=Neutral, Interaction=Default | ✅ match | 2 (0.002%) | 442×260 | 442×260 |
| State=Active, Trend=Neutral, Interaction=Hover | ✅ match | 1 (0.001%) | 442×260 | 442×260 |
| State=Active, Trend=Neutral, Interaction=Focus | ✅ match | 2 (0.002%) | 456×274 | 456×274 |
| State=Active, Trend=Warning, Interaction=Default | ✅ match | 2 (0.002%) | 442×260 | 442×260 |
| State=Active, Trend=Warning, Interaction=Hover | ✅ match | 2 (0.002%) | 442×260 | 442×260 |
| State=Active, Trend=Warning, Interaction=Focus | ✅ match | 2 (0.002%) | 456×274 | 456×274 |

## Notes

- Figma's stroke is centred on the chip's edge, so its exports start half a pixel outside the chip. The chip draws it with two half-pixel shadows: Chrome rounds a fractional `outline-offset`, which put the stroke fully inside.
- The story frame used to pad that half-pixel outset with CSS padding, which Chrome snaps to a whole pixel, moving the whole chip 1 device pixel. `FigmaFrame` now pads whole pixels and moves the remainder with a transform. Only WizMetricChip has a fractional outset, so no other story changes.
- Active content (bar, label, value, change) is 131 px inside the fixed 129 px chip, as in Figma. Children don't shrink, so it overflows the bottom padding instead of squeezing the label.
- The Down variants' remaining 0.05% is the arrow's strokes: Figma turns its up arrow 180°, the chip uses Tabler's down arrow.
