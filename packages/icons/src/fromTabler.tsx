import { forwardRef } from "react";
import type { TablerIcon } from "@tabler/icons-react";
import type { WizIconComponent, WizIconProps } from "./createIcon";

/** Figma's icon stroke, in px. Figma keeps it at every icon size: a 16 px icon still has 1.5. */
const STROKE = 1.5;

/** The size in px, when `size` gives one: a number, or a string such as "20" or "20px". */
function pixels(size: number | string): number | undefined {
  if (typeof size === "number") return size;
  const match = /^\s*(\d*\.?\d+)(px)?\s*$/.exec(size);
  return match ? Number(match[1]) : undefined;
}

/**
 * Wraps a Tabler outline icon so it behaves like the generated Figma icons: 1.5 px strokes at
 * every size, `title` as its accessible name (hidden from screen readers without one) and a
 * `data-icon` attribute. Most generated icons are made with it; use it for any other Tabler icon:
 *
 *   import IconRocket from "@tabler/icons-react/icons/IconRocket";
 *   export const RocketIcon = fromTabler("rocket", IconRocket);
 *
 * The stroke stays 1.5 px when `size` is in px (a number, "20" or "20px"). Other units, such as
 * "1em", can't be converted here, so the stroke stays 1.5 of Tabler's 24 units and scales with
 * the icon (1.5 px at 24 px).
 */
export function fromTabler(name: string, Tabler: TablerIcon): WizIconComponent {
  const Icon = forwardRef<SVGSVGElement, WizIconProps>(function Icon(
    { size = 24, title, ...props },
    ref,
  ) {
    // Tabler's `stroke` prop is the stroke width, so the SVG `stroke` and `strokeWidth`
    // attributes are dropped: they don't affect the generated Figma icons either.
    const rest = { ...props };
    delete rest.stroke;
    delete rest.strokeWidth;
    const a11y = title
      ? { role: "img" as const, "aria-label": title }
      : { "aria-hidden": true as const, focusable: "false" as const };
    // Tabler draws in a 24-unit box, so its strokes grow and shrink with the icon.
    const px = pixels(size);
    const stroke = px ? (STROKE * 24) / px : STROKE;
    return (
      <Tabler
        ref={ref}
        size={size}
        stroke={stroke}
        title={title}
        data-icon={name}
        {...a11y}
        {...rest}
      />
    );
  });
  Icon.displayName = `WizIcon(${name})`;
  return Icon;
}
