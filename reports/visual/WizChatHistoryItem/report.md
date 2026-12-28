# WizChatHistoryItem: Figma vs Storybook

1/3 variants match (pixelmatch threshold 0.1, anti-aliasing ignored, max 0.1% differing pixels).

| Variant | Result | Differing pixels | Figma size | Story size |
|---|---|---|---|---|
| State=Default | ❌ differs | 136 (0.186%) | 760×96 | 760×96 |
| State=Hover | ✅ match | 16 (0.022%) | 760×96 | 760×96 |
| State=Active | ❌ differs | 140 (0.192%) | 760×96 | 760×96 |

## Notes

- Default and Active differ only in the time text: Figma rounds "12 minutes ago" to a whole-pixel
  box (83 px), so the right-aligned text sits under a pixel apart. Icon, title, fills, padding and
  height all line up.
- With the sub-pixel check from PR #46 (horizontal shifts up to 1 px forgiven), all 3 variants
  match (0.003–0.007%).
