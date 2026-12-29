# WizSelectionBar: Figma vs Storybook

2/3 variants match (pixelmatch threshold 0.1, anti-aliasing ignored, max 0.1% differing pixels).

| Variant | Result | Differing pixels | Figma size | Story size |
|---|---|---|---|---|
| State=Inline | ✅ match | 19 (0.018%) | 1120×96 | 1120×96 |
| State=Web | ❌ differs | 552 (0.141%) | 1360×288 | 1360×288 |
| State=Mobile | ✅ match | 18 (0.007%) | 884×288 | 884×288 |

## Notes

- Re-exported from Figma on 29 Dec 2026, after #27 merged (WizNavIconButton md corner 8 → 4 px).
- State=Web's remaining 0.141% is text and the divider sitting under 1 px left of Figma: Figma rounds the "Clear selection" label up to a whole pixel. With the sub-pixel check from #46 all three variants match (Web: 8 differing pixels, 544 forgiven).
