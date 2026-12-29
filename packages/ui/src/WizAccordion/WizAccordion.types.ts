import type { HTMLAttributes, MouseEvent, ReactNode } from "react";
import type { WizIconComponent } from "@wizdesign/icons";
import type { LayoutProp } from "../theme";

/** The icon button in the title bar, e.g. Edit. A separate control from the toggle. */
export interface WizAccordionAction {
  /** Names the action for screen readers, e.g. "Edit shipping". */
  label: string;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
  /** The 20 px icon, as a component. Default PencilIcon (Figma's edit icon). */
  icon?: WizIconComponent;
}

export interface WizAccordionProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Figma `Title`: the section name, a word or two. */
  title: ReactNode;
  /**
   * Figma `Badge`: a WizBadge (sm) after the title, for a status or count. It is part of the
   * toggle's name, so it must not be interactive itself.
   */
  badge?: ReactNode;
  /**
   * Figma `Search`: a WizSearchBar (md) that filters the content. Shown only when Expanded:
   * beside the title on Web, under it on Mobile.
   */
  search?: ReactNode;
  /** Figma `Action Button`: an icon button for a section action such as Edit. */
  action?: WizAccordionAction;
  /** Figma `Content`: what the section shows when Expanded. */
  children?: ReactNode;
  /** Figma `State`, controlled. Pair with `onExpandedChange`. */
  expanded?: boolean;
  /** Figma `State` when uncontrolled. Default true (Expanded). */
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /**
   * Figma `Device`. Web keeps the search beside the title and has a hover fill; Mobile puts the
   * search under the title and has none. Default: the surrounding DensityProvider (Web).
   */
  device?: LayoutProp;
  /** The heading level around the title. Default 3. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** The line under the section. Hide it on the last one if the container has its own edge. Default true. */
  divider?: boolean;
}
