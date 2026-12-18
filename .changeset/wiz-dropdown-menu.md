---
"@wizdesign/ui": minor
---

Add `WizDropdownMenu` (Figma `WizDropdownMenu`): the popup panel that holds WizMenuItems, with an optional header, search field and footer, and the Actions/Choices/Filter, Described and Export layouts. With a search or footer the popup is a small dialog holding the menu (the trigger uses `aria-haspopup="dialog"`); otherwise it is a menu. It never grows past the window: the rows scroll while the header, search and footer stay put, and `maxHeight` caps it lower. `label` is required when there's no `header`. Built on MUI's Popper, ClickAwayListener and MenuList for focus and keyboard handling. The Date range and Custom range types are not built yet.
