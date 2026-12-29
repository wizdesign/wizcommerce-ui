# @wizdesign/ui

## 0.3.0

### Minor Changes

- 9b5c009: WizNavIconButton follows Figma's new sizes: `xs` 24 px (16 px icon, the old `sm`), `sm` 32 px (new, 24 px icon) and `md` 40 px. Corners are now `radius/xs` on xs and sm and `radius/sm` on md, with the focus ring one radius step up. **Breaking:** rename `size="sm"` to `size="xs"`.
- f3647f8: Add WizSearchFilter (a WizSearchBar sm plus a filter button that opens the column-filter menu, with a "Filters, 2 applied" dot) and WizMultiCartButton (the store-header cart control: open the active cart, or switch carts from a menu; count badge capped at 9+).
- 62e8039: Add WizAccordion (collapsible section with title bar, badge, search and action) and WizGroupHeader (collapsible header for groups of rows in a list).
- 02e612e: Add `WizFilterTree` (Figma `WizFilterTree`): the category tree inside one filter of the filter side panel, built from WizTreeNode rows. Pass the categories as `items`; parents show ticked or the dash from their leaves, ticking a parent ticks or clears every leaf under it, and branches holding a ticked leaf start open. One tab stop with the tree keys (Up/Down, Right/Left, Home/End, Space), and counts read out as "Candles, 8 products".
- 6ca8452: Add WizPipelineStepper: where a deal sits in the sales pipeline, for CRM record headers (default) and feed cards (compact). Supports skipped stages and won/lost outcomes; renders the "Current stage" label as text and the stages as an `<ol>` with `aria-current="step"`.
- 6587b80: Add WizQuantityStepper: Add → − / quantity / + with delete at the minimum, Read-only, sm/md, Square/Round, `min`/`step`/`max` for packs and order minimums, a spinbutton with Up/Down/Home/End, buttons named after the product, and announced changes.
- f3033b2: WizStepperDot gets a `lost` state: error/main with an ×, the same in both colours, for where a deal stopped. WizPipelineStepper uses it for a lost deal.
- 9220dc7: Add WizStepper: a step indicator for short linear flows (checkout, setup), built on WizStepperDot and WizDivider. Renders a named `<ol>` with `aria-current="step"` on the current step.
- 359fb62: Add WizTimelineStep: one event in a vertical timeline (order tracking, shipment status, activity feeds), with a dot-and-line rail beside the label. Steps render as list items, newest first, and the rail stays joined when a label wraps.
- bd6a0ed: Add WizViewToggle: a segmented control that switches how one set of data is shown (grid or list, order status, segments). Icon, text and segmented types at md and sm, built from WizTab segments, as a group of `aria-pressed` buttons.

## 0.2.0

### Minor Changes

- 16d30f6: WizFilterDropdown opens a WizDropdownMenu: pass the rows as children (or a function that gets `close`) and the rest of the menu in `menuProps`. The menu sits 8 px below the trigger, as in Figma, and is named after the filter's `label`. Open state can be left to the component or controlled with `open` and `onOpenChange`. The `menu` slot stays for custom panels. WizDropdownMenu gains an `offset` prop, and returns focus to the trigger when a picked row closes it.
- 9ce2367: WizButton: add `variant="tertiary-neutral"`, Figma's grey text button (Type=Tertiary Neutral), for actions that shouldn't draw the eye such as a filter's Clear. On an inverse surface it looks the same as tertiary, as in Figma.
- 51142de: Add `WizDropdownMenu` (Figma `WizDropdownMenu`): the popup panel that holds WizMenuItems, with an optional header, search field and footer, and the Actions/Choices/Filter, Described and Export layouts. With a search or footer the popup is a small dialog holding the menu (the trigger uses `aria-haspopup="dialog"`); otherwise it is a menu. It never grows past the window: the rows scroll while the header, search and footer stay put, and `maxHeight` caps it lower. `label` is required when there's no `header`. Built on MUI's Popper, ClickAwayListener and MenuList for focus and keyboard handling. The Date range and Custom range types are not built yet.
- 8605187: Add `WizInput`, the single-line text field from Figma (Input Field): outlined or filled, sm / md / lg, label above or inline, helper text, error, disabled and read-only states, and optional leading and trailing icons. It is a native `<input>` tied to its `<label>`, with the helper text linked through `aria-describedby`.
- f5495ca: Add `WizMenuItem`, a menu row (Figma `WizMenuItem`) with icon, radio, checkbox and tile leading slots, description, count, submenu chevron and a destructive tone. Built on MUI's `MenuItem`, so it must sit inside a `MenuList` or `Menu`.
- c1f8b96: Add `WizSearchBar`, the product search box from Figma: md (40 px) or sm (32 px), a Clear button while there is a query, and an optional "Search by image" button on md (`onImageSearch`). It is a native `<input type="search">` in a `role="search"` landmark: Enter calls `onSearch`, Esc clears, and clearing keeps focus in the input.

## 0.1.1

### Patch Changes

- 210d995: Doc comments on `WizButton`, `WizKeyValueRow`, `WizModeSwitch` and `WizSwitch` put HTML element names in code formatting, so editors and the docs site show `<button>` instead of an empty element.

## 0.1.0

### Minor Changes

- 9af4b4b: First release: `@wizdesign/tokens`, `@wizdesign/icons`, `@wizdesign/ui` and `@wizdesign/fonts`,
  privately on GitHub Packages.
- 31caa68: Icons now use Tabler's names, following design's rename in Figma. **Breaking:** update imports
  (and `<WizIcon name>` strings, in kebab-case) with the table below.

  - **92 icons renamed.** Watch `LayoutIcon`: it still exists but is now the old
    `DashboardIcon`; the old `LayoutIcon` is `Columns3Icon`. `MoreActionsIcon` and
    `GridViewIcon` both become `LayoutGridIcon`, and `File2Icon` and `DocumentIcon` both become `FileIcon`.
  - **9 icons retired** (`deprecated/…` in Figma), each replaced by an existing icon with the same or
    Tabler's drawing: `ArrowBackIcon` → `ArrowLeftIcon`, `ArrowDiagonalIcon` → `ArrowUpRightIcon`, `DocumentIcon` → `FileIcon`, `GridViewIcon` → `LayoutGridIcon`, `MobileIcon` → `DeviceMobileIcon`, `NotificationsIcon` → `BellIcon`, `OpenIcon` → `ExternalLinkIcon`, `SavedBookmarkIcon` → `BookmarkIcon`, `VisitsIcon` → `MapPinIcon`.
  - `ArchiveIcon` and `GridDotsIcon` are now drawn by Tabler, after design moved them to 1.5 px lines.
  - Components keep their look: `WizActionChip`, `WizBadge` and `WizModeSwitch` use the new names.
  - Tokens: `Display/LG|MD|SM/Book` text styles added (weight 350); `Display/LG|MD|SM/Semibold`
    removed; every `Display/*/Medium` style now uses Recife Text Medium (500): LG was 600, the
    others 400. `--wc-font-weight-light` is removed (Light is retired in Figma).
  - Fonts: the heading family is now named `"Recife Text"` (was `"RecifeText"`), in both
    `--wc-font-family-heading` and `@wizdesign/fonts/fonts.css`. Update any CSS that names the
    family directly; the theme and `textStyle()` pick it up automatically.

  | Old                        | New                             |
  | -------------------------- | ------------------------------- |
  | `ActionsIcon`              | `ClickIcon`                     |
  | `AddUserIcon`              | `UserPlusIcon`                  |
  | `AgentIcon`                | `RobotFaceIcon`                 |
  | `AppStoreIcon`             | `BuildingStoreIcon`             |
  | `ArrowHorizontalIcon`      | `ArrowsHorizontalIcon`          |
  | `AttachmentIcon`           | `PaperclipIcon`                 |
  | `CalendarWeek1Icon`        | `CalendarWeekIcon`              |
  | `ChartIcon`                | `ChartHistogramIcon`            |
  | `CollapseIcon`             | `ArrowsDiagonalMinimize2Icon`   |
  | `ColorPickerIcon`          | `TextColorIcon`                 |
  | `ColoursIcon`              | `ColorSwatchIcon`               |
  | `CommentIcon`              | `MessageCircleIcon`             |
  | `ContentIcon`              | `LibraryIcon`                   |
  | `CornerRadiusIcon`         | `BorderRadiusIcon`              |
  | `CureencyDollarIcon`       | `CurrencyDollarIcon`            |
  | `DashboardIcon`            | `LayoutIcon`                    |
  | `DealsIcon`                | `HeartHandshakeIcon`            |
  | `DesktopIcon`              | `DeviceDesktopIcon`             |
  | `DiscountIcon`             | `ReceiptTaxIcon`                |
  | `DoorExit1Icon`            | `DoorExitIcon`                  |
  | `DotsHorizontalIcon`       | `DotsIcon`                      |
  | `DragIcon`                 | `GripVerticalIcon`              |
  | `EditIcon`                 | `PencilIcon`                    |
  | `EmailIcon`                | `MailIcon`                      |
  | `ExcelExportIcon`          | `FileExportIcon`                |
  | `File2Icon`                | `FileIcon`                      |
  | `FilesIcon`                | `FolderIcon`                    |
  | `FooterIcon`               | `LayoutBottombarIcon`           |
  | `ForwardIcon`              | `CornerUpRightDoubleIcon`       |
  | `GitFork1Icon`             | `GitForkIcon`                   |
  | `GraphIcon`                | `ActivityIcon`                  |
  | `GridDots1Icon`            | `GridDotsIcon`                  |
  | `GuestIcon`                | `SpyIcon`                       |
  | `HamburgerIcon`            | `Menu2Icon`                     |
  | `HeaderIcon`               | `LayoutNavbarIcon`              |
  | `HeadingTextIcon`          | `LetterCaseIcon`                |
  | `HtmlIcon`                 | `FileTypeHtmlIcon`              |
  | `IconographyIcon`          | `Settings2Icon`                 |
  | `ImageDownloadIcon`        | `PhotoDownIcon`                 |
  | `ImageIcon`                | `PhotoIcon`                     |
  | `ImageSuggestionIcon`      | `PhotoSparkIcon`                |
  | `InfoCircleIcon`           | `InfoSquareRoundedIcon`         |
  | `IntegrationsIcon`         | `PlugConnectedIcon`             |
  | `LayersIcon`               | `Stack2Icon`                    |
  | `LayoutIcon`               | `Columns3Icon`                  |
  | `LeadsIcon`                | `HeadsetIcon`                   |
  | `List1Icon`                | `ListIcon`                      |
  | `LogicAnd1Icon`            | `LogicAndIcon`                  |
  | `LogicOr1Icon`             | `LogicOrIcon`                   |
  | `LogoIcon`                 | `SquareLetterLIcon`             |
  | `LongTextIcon`             | `TextPlusIcon`                  |
  | `MailOff1Icon`             | `MailOffIcon`                   |
  | `ManageColumnsIcon`        | `LayoutColumnsIcon`             |
  | `ManageIcon`               | `AdjustmentsAltIcon`            |
  | `Message2Icon`             | `Message2SparkIcon`             |
  | `MicIcon`                  | `MicrophoneIcon`                |
  | `MoreActionsIcon`          | `LayoutGridIcon`                |
  | `MotionIcon`               | `BounceRightIcon`               |
  | `MultiSelectIcon`          | `ListCheckIcon`                 |
  | `PlayIcon`                 | `PlayerPlayIcon`                |
  | `ProductListingIcon`       | `ListDetailsIcon`               |
  | `ProductToolsIcon`         | `PackagesIcon`                  |
  | `RedoIcon`                 | `ArrowForwardUpIcon`            |
  | `RenameIcon`               | `FormsIcon`                     |
  | `ReportIcon`               | `FileReportIcon`                |
  | `RetryIcon`                | `RotateIcon`                    |
  | `RulerMeasure1Icon`        | `RulerMeasureIcon`              |
  | `SalesIcon`                | `Receipt2Icon`                  |
  | `SelectIcon`               | `CheckboxIcon`                  |
  | `SendIcon`                 | `Send2Icon`                     |
  | `ShoppingCartPlus1Icon`    | `ShoppingCartPlusIcon`          |
  | `SidebarCloseIcon`         | `LayoutSidebarLeftCollapseIcon` |
  | `SidebarOpenIcon`          | `LayoutSidebarLeftExpandIcon`   |
  | `SpacingIcon`              | `SpacingHorizontalIcon`         |
  | `SparkleIcon`              | `SparklesIcon`                  |
  | `StructureIcon`            | `AppWindowIcon`                 |
  | `TablerIconClockHour4Icon` | `ClockHour4Icon`                |
  | `TabletIcon`               | `DeviceTabletIcon`              |
  | `Text2Icon`                | `TextSizeIcon`                  |
  | `TextIcon`                 | `TextRecognitionIcon`           |
  | `ThemeIcon`                | `PaletteIcon`                   |
  | `ToggleLeft1Icon`          | `ToggleLeftIcon`                |
  | `TransformIcon`            | `VectorIcon`                    |
  | `TruckIcon`                | `TruckDeliveryIcon`             |
  | `UiIcon`                   | `AppWindowBottomIcon`           |
  | `UndoIcon`                 | `ArrowBackUpIcon`               |
  | `UserCog1Icon`             | `UserCogIcon`                   |
  | `VariantsIcon`             | `VersionsIcon`                  |
  | `ViewSimilarIcon`          | `CardsIcon`                     |
  | `Wand1Icon`                | `WandIcon`                      |
  | `WorldWww1Icon`            | `WorldWwwIcon`                  |
  | `WriteIcon`                | `WritingSignIcon`               |

### Patch Changes

- Updated dependencies [9af4b4b]
- Updated dependencies [31caa68]
  - @wizdesign/tokens@0.1.0
  - @wizdesign/icons@0.1.0
