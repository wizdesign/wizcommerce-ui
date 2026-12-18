# @wizdesign/ui

## 0.2.0

### Minor Changes

- dfd03ea: WizButton: add `variant="tertiary-neutral"`, Figma's grey text button (Type=Tertiary Neutral), for actions that shouldn't draw the eye such as a filter's Clear. On an inverse surface it looks the same as tertiary, as in Figma.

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
