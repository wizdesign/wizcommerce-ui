import type { HTMLAttributes, MouseEventHandler } from "react";
import type { WizAvatarColor } from "../WizAvatar";
import type { WizBadgeColor } from "../WizBadge";

export interface WizCustomerCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Figma `Name`: the business name. It is the card's heading and names its actions. */
  name: string;
  /** Figma `Code`: the customer code, e.g. "CUS-10482". */
  code?: string;
  /** Figma `Address`: one short line (street, area, city). Ends in "…" if it's too long. */
  address?: string;
  /** Figma `Orders`: the count with its noun, e.g. "8 orders". Left out when not set. */
  orders?: string;
  /** Figma `Quotes`: e.g. "12 quotes". */
  quotes?: string;
  /** Figma `Drafts`: e.g. "1 draft", or "No drafts". */
  drafts?: string;
  /** Figma `Show avatar`. Default true. The avatar is decorative: the name is written next to it. */
  avatar?: boolean;
  /** A logo or photo for the avatar. Falls back to initials if it fails to load. */
  avatarSrc?: string;
  /** Initials for the avatar. Default: the first letters of the first two words of `name` ("BH"). */
  avatarInitials?: string;
  /** Avatar colour. Default: derived from `name`, so a customer keeps one colour. */
  avatarColor?: WizAvatarColor;
  /**
   * Figma `Show badge`: a small outlined badge after the name, e.g. "Customer" or "Prospect".
   * Use it only to tell types apart in a mixed list. Not shown when not set.
   */
  badge?: string;
  /** Badge colour. Default green. */
  badgeColor?: WizBadgeColor;
  /** Figma `Show cart`: shows the Cart chip, which starts a cart for this customer. */
  onCart?: MouseEventHandler<HTMLButtonElement>;
  /** The Cart chip's visible text. Default "Cart". */
  cartLabel?: string;
  /** The Cart chip's accessible name. Default "Start a cart for {name}". */
  cartAriaLabel?: string;
  /** Shows the View link, which opens the customer. */
  onView?: MouseEventHandler<HTMLButtonElement>;
  /** The View link's visible text. Default "View". */
  viewLabel?: string;
  /** The View link's accessible name. Default "Open {name}". */
  viewAriaLabel?: string;
  /** The name's heading level. Default 3. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}
