# WizGroupHeader: Figma vs Storybook

0/6 variants match (pixelmatch threshold 0.1, anti-aliasing ignored, max 0.1% differing pixels).

| Variant | Result | Differing pixels | Figma size | Story size |
|---|---|---|---|---|
| State=Expanded, Interaction=Default | ❌ differs | 55 (0.29%) | 296×64 | 296×64 |
| State=Expanded, Interaction=Hover | ❌ differs | 55 (0.29%) | 296×64 | 296×64 |
| State=Expanded, Interaction=Focus | ❌ differs | 351 (1.406%) | 312×80 | 312×80 |
| State=Collapsed, Interaction=Default | ❌ differs | 55 (0.29%) | 296×64 | 296×64 |
| State=Collapsed, Interaction=Hover | ❌ differs | 55 (0.29%) | 296×64 | 296×64 |
| State=Collapsed, Interaction=Focus | ❌ differs | 351 (1.406%) | 312×80 | 312×80 |

## Why the variants differ

Every differing pixel is inside the count badge or on the right edge of the focus ring; the
chevron, label, padding, hover fill and the rest of the ring match. Figma rounds auto-width text
up to whole pixels (label 73.32 → 74 px, badge 25.63 → 26 px), so its header is 148 px wide where
the browser lays it out at 146.95 px: the badge text sits ~0.7 px further left and the ring's right
edge 1 px in. The nested WizBadge (Neutral, sm) already differs from Figma on its own (0.284%, see
reports/visual/WizBadge).
