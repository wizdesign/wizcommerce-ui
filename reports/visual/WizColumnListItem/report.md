# WizColumnListItem: Figma vs Storybook

9/9 variants match (pixelmatch threshold 0.1, anti-aliasing ignored, max 0.1% differing pixels).

| Variant | Result | Differing pixels | Figma size | Story size |
|---|---|---|---|---|
| Checked=On, State=Default | ✅ match | 3 (0.003%) | 960×120 | 960×120 |
| Checked=On, State=Hover | ✅ match | 3 (0.003%) | 960×120 | 960×120 |
| Checked=On, State=Focus | ✅ match | 3 (0.002%) | 976×136 | 976×136 |
| Checked=On, State=Dragging | ✅ match | 3 (0.002%) | 992×152 | 992×152 |
| Checked=Off, State=Default | ✅ match | 2 (0.002%) | 960×120 | 960×120 |
| Checked=Off, State=Hover | ✅ match | 2 (0.002%) | 960×120 | 960×120 |
| Checked=Off, State=Focus | ✅ match | 2 (0.002%) | 976×136 | 976×136 |
| Checked=Off, State=Dragging | ✅ match | 2 (0.001%) | 992×152 | 992×152 |
| Checked=Locked, State=Default | ✅ match | 2 (0.002%) | 960×120 | 960×120 |

## Notes

- Hover and Focus force the state only on the row (`li`) and its checkbox (`input`), as a real
  pointer and Tab do. Forcing it on every element also lit up the checkbox's hover border and
  the handle's and pin's own focus rings, which Figma doesn't draw.
