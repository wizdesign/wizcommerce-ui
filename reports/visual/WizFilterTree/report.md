# WizFilterTree: Figma vs Storybook

1/2 variants match (pixelmatch threshold 0.1, anti-aliasing ignored, max 0.1% differing pixels).

| Variant | Result | Differing pixels | Figma size | Story size |
|---|---|---|---|---|
| State=Collapsed | ✅ match | 38 (0.062%) | 512×120 | 512×120 |
| State=Expanded | ❌ differs | 285 (0.199%) | 512×280 | 512×280 |

**State=Expanded:** the 148 pixels in the Gifts and Beauty & Wellness checkboxes are a Figma
inconsistency, not drift. Figma's preset draws the dash on both, but Lip Balm is the only leaf
under them and it's ticked, so WizFilterTree (which derives a parent's state from its leaves)
ticks them. The other 137 pixels (0.096%) are text anti-aliasing, under the 0.1% threshold.
Flagged for design: either tick both parents or add an unticked sibling to Lip Balm.
