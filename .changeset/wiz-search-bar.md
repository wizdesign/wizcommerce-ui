---
"@wizdesign/ui": minor
---

Add `WizSearchBar`, the product search box from Figma: md (40 px) or sm (32 px), a Clear button while there is a query, and an optional "Search by image" button on md (`onImageSearch`). It is a native `<input type="search">` in a `role="search"` landmark: Enter calls `onSearch`, Esc clears, and clearing keeps focus in the input.
