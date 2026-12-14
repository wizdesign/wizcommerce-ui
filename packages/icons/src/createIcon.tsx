import {
  forwardRef,
  type ForwardRefExoticComponent,
  type ReactNode,
  type RefAttributes,
  type SVGProps,
} from "react";

export interface WizIconProps extends Omit<SVGProps<SVGSVGElement>, "ref" | "children"> {
  /** Width and height. Number = px. Default: the icon's Figma size (24 for most). */
  size?: number | string;
  /**
   * Accessible name. Leave it out for decorative icons (the icon is then hidden from
   * screen readers); set it when the icon is the only content of a control or conveys meaning.
   */
  title?: string;
}

/** An icon component: a generated icon, or any icon wrapped with `fromTabler`. */
export type WizIconComponent = ForwardRefExoticComponent<
  WizIconProps & RefAttributes<SVGSVGElement>
>;

/** Wraps generated SVG content in a sized, accessible <svg>. Used by the generated icons. */
export function createIcon(
  name: string,
  viewBox: string,
  content: ReactNode,
): WizIconComponent {
  const [, , w = 24, h = 24] = viewBox.split(" ").map(Number);
  const Icon = forwardRef<SVGSVGElement, WizIconProps>(function Icon(
    { size = w, title, ...rest },
    ref,
  ) {
    // `size` sets the width; non-square marks (e.g. WizPilotIcon, 16×18) keep their proportions.
    const height = typeof size === "number" ? (size * h) / w : size;
    const a11y = title
      ? { role: "img" as const, "aria-label": title }
      : { "aria-hidden": true as const, focusable: "false" as const };
    return (
      <svg
        ref={ref}
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={height}
        viewBox={viewBox}
        fill="none"
        data-icon={name}
        {...a11y}
        {...rest}
      >
        {title ? <title>{title}</title> : null}
        {content}
      </svg>
    );
  });
  Icon.displayName = `WizIcon(${name})`;
  return Icon;
}
