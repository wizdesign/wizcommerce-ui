---
"@wizdesign/ui": patch
---

Components read their gaps and padding from the semantic spacing tokens (`space(theme, "desktop", "component/…")`) instead of `wizSpace(n)`, matching what Figma binds. No visual change. WizDropdownMenu's default `offset` comes from `component/xs` (still 4 px).
