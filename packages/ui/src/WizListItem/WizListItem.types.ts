import type { LiHTMLAttributes, MouseEvent, ReactNode } from "react";
import type { WizBadgeColor } from "../WizBadge";

export type WizListItemFormat = "person" | "detail" | "status";

export interface WizListItemProps extends Omit<
  LiHTMLAttributes<HTMLLIElement>,
  "title" | "onClick" | "children"
> {
  /**
   * Figma `Format`. person: avatar, name with a badge, subtitle. detail: title, badge before the
   * subtitle, tag and date on the right. status: a name with a status badge on the right.
   * Default person. Use one format per list.
   */
  format?: WizListItemFormat;
  /** Figma `Title`: the person's name or the record's title. One line; it truncates. */
  title: string;
  /** Figma `Subtitle`: a role, code or short line (person and detail). */
  subtitle?: string;
  /**
   * Figma `Avatar` (person only). Default: a WizAvatar md built from `title`, hidden from screen
   * readers because the name is written beside it. Pass your own WizAvatar (e.g. with a photo),
   * or `false` for Figma `Show avatar` off.
   */
  avatar?: ReactNode | false;
  /**
   * Figma `Show badge`: one or two words, read after the title ("Priya Raman, Active"). Drawn as a
   * WizBadge: filled sm beside the title (person) or on the right (status), inline before the
   * subtitle (detail).
   */
  badge?: string;
  /** The badge's colour, by meaning. Default green. */
  badgeColor?: WizBadgeColor;
  /** Figma `Tag` (detail only): a short word at the top right, e.g. "New", "Due". */
  tag?: string;
  /** Figma `Date` (detail only): under the tag, "27 Jul" this year, "27 Jul, 2025" otherwise. */
  date?: string;
  /** Figma `Show divider`: a 1 px hairline along the bottom. Leave it off the last row. */
  divider?: boolean;
  /**
   * Figma State=Selected: the current or picked row. The fill alone is too faint to show it, so
   * pair it with `radio` in pickers (the row is then an option with aria-selected). On a row with
   * `href` or `onClick`, the link or button gets `aria-current="true"`.
   */
  selected?: boolean;
  /**
   * Figma `Show radio` (person only): the row becomes an option in a single-choice listbox
   * (role="option", aria-selected). Put the rows in a `role="listbox"` list that moves focus with
   * the arrow keys and picks with Enter or Space.
   */
  radio?: boolean;
  /** Makes the whole row a link to this address. The title is the link's text. */
  href?: string;
  /** Makes the whole row a button. The title is the button's text. */
  onClick?: (event: MouseEvent<HTMLElement>) => void;
}
