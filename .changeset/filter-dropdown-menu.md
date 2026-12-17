---
"@wizdesign/ui": minor
---

WizFilterDropdown opens a WizDropdownMenu: pass the rows as children (or a function that gets `close`) and the rest of the menu in `menuProps`. The menu sits 8 px below the trigger, as in Figma, and is named after the filter's `label`. Open state can be left to the component or controlled with `open` and `onOpenChange`. The `menu` slot stays for custom panels. WizDropdownMenu gains an `offset` prop, and returns focus to the trigger when a picked row closes it.
