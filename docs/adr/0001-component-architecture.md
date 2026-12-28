# 1. How components are built: hand-built atoms, MUI behaviour for the hard parts

- **Status:** accepted (18 December 2026)
- **Date:** 15 December 2026
- **Deciders:** Toshib (engineering), Siddharth (design), Immanuel

## Context

The first 28 components are atoms: buttons, pills, chips, checkboxes, switches, badges. Each is a
native HTML element (`<button>`, `<input type="checkbox">`, `<hr>`) styled with `styled()` and the
token helpers. The browser gives them their keyboard and screen reader behaviour for free, so
hand-building them was quick and left nothing to get wrong.

The components on the roadmap are different: menus, Select, Combobox, Dialog, Drawer, Toast,
long lists. Their hard part isn't how they look but how they behave:

- **Popups** have to be positioned next to their trigger, flip when there's no room, stay in view
  on scroll, and sit above everything else.
- **Focus** has to move into a dialog, stay inside it, and go back to the trigger on close.
- **Keyboard movement between items** (arrow keys, Home/End, typing a letter to jump) and the
  ARIA that goes with it (`aria-activedescendant`, roving `tabIndex`) have to follow the WAI-ARIA
  patterns screen reader users expect.
- **Long lists** need virtualisation to stay fast.

This behaviour is slow to write and easy to get subtly wrong; most accessibility bugs in hand-built
menus and dialogs live here. MUI 9 is already a peer dependency of `@wizdesign/ui`, and its
components have this behaviour, tested across browsers and screen readers. `WizTooltip` already
uses MUI's `Tooltip` for positioning and open/close timing.

## Decision

**1. Hand-build when a native element gives the behaviour.** Buttons, links, checkboxes, radios,
switches, text inputs, text areas, pills, chips, badges, dividers, progress bars. Use the native
element, style it with `styled()` and the token helpers, and add only the ARIA the native element
lacks (for example `role="switch"`).

**2. Build on MUI's behaviour when a component needs any of these**, using MUI's smallest
building block that does the job, not its finished component:

| Needs                                                           | Build on                                                                       | Adds (minified) |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------ | --------------- |
| A popup anchored to a trigger                                   | `Popper` + `ClickAwayListener`                                                 | ~29 KB          |
| Keyboard movement between items (menus, Select's list)          | `MenuList` inside a `Popper`                                                   | ~11 KB more     |
| Focus moved in, trapped and restored; Escape and backdrop close | `Modal` (Dialog, Drawer)                                                       | ~24 KB          |
| Type-to-filter with a list (Combobox)                           | `useAutocomplete`                                                              | ~16 KB          |
| Announced, timed messages                                       | `Snackbar`                                                                     | ~22 KB          |
| Long lists                                                      | virtualisation (`react-window` or similar), added when the first list needs it |                 |

Sizes are what each adds on top of `@mui/material/styles`, which every component already ships,
measured with esbuild against MUI 9.6 (15 December 2026). Blocks share internals, so `Popper`,
`Modal` and `MenuList` together add ~55 KB, not the sum. MUI's finished components are much larger
for what they add: `Select` ~82 KB, `Menu` ~43 KB, `Tooltip` ~45 KB, `Popover` ~33 KB. Use one only
when rebuilding it from the blocks would mean re-writing its behaviour.

**3. MUI is the behaviour, never the look or the API.** A component built on MUI:

- is restyled completely from tokens, so nothing of MUI's default look shows (MUI's own visual
  components — `Button`, `Card`, `Paper`, `Typography` — are never used inside a Wiz component);
- has a Wiz API named after the Figma properties, like every other component. It doesn't spread
  unknown props onto the MUI component or re-export MUI's props, so a future MUI change, or a move
  off MUI, doesn't break apps;
- imports from MUI's one-level paths (`@mui/material/Popper`), so apps only ship what's used.

**4. No second behaviour library.** Not Radix, Headless UI, React Aria or Downshift. One library
means one set of focus and portal rules, one bundle cost, and one thing to upgrade. Revisiting this
takes a new ADR.

**5. The first component of each kind sets the pattern.** `WizDropdownMenu` is the first
component built under rule 2 (`Popper` + `MenuList`); it sets the wrapper shape, how MUI's parts
are styled and how the behaviour is tested. Select, Combobox and Dialog follow it and reuse its
popup.

## Consequences

- **Good:** popups, dialogs and menus get proven keyboard and screen reader behaviour from the
  start; the team writes styling and the Wiz API, not focus management.
- **Good:** apps already install MUI for the theme, so there is no new dependency.
- **Cost:** components built on MUI are larger than atoms: 10–30 KB minified per building block
  (table above), paid once per app however many components share it. The 25 KB budget for a
  simple component applies to atoms, not to these. `WizTooltip` predates this ADR and uses MUI's
  `Tooltip` (~45 KB); moving it onto `Popper` is worth doing once the menu has set the pattern.
- **Cost:** MUI upgrades can change behaviour under us. Each component's tests cover its keyboard
  and screen reader behaviour, and the visual check covers its look, so an upgrade that changes
  either fails CI.
- **Cost:** React Native can't reuse this behaviour. It shares tokens and icons
  (`@wizdesign/tokens`, `@wizdesign/icons` have no MUI); native components will need their own
  behaviour layer, decided when React Native work starts.
