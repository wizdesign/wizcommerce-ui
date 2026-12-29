# WizTimelineStep: Figma vs Storybook

3/3 variants match (pixelmatch threshold 0.1, anti-aliasing ignored, max 0.1% differing pixels).

| Variant | Result | Differing pixels | Figma size | Story size |
|---|---|---|---|---|
| Position=first | ✅ match | 1 (0.001%) | 1200×80 | 1200×80 |
| Position=middle | ✅ match | 17 (0.018%) | 1200×80 | 1200×80 |
| Position=last | ✅ match | 23 (0.048%) | 1200×40 | 1200×40 |

## Notes

- Re-exported after the 29 Dec Figma publish: one layout for every position (label at the top, dot centred at y 10 on its first line), 40 px steps (20 on last), and a 16 px gap below the label on first and middle.
- Checked in Storybook (LongLabels): with labels wrapping to two and three lines, each step starts where the one above ends, the line below the dot runs to the bottom of the step, and the 16 px gap stays below the label.
