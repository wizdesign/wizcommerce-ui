import { forwardRef } from "react";
import type { TablerIcon } from "@tabler/icons-react";
import type { WizIconComponent, WizIconProps } from "./createIcon";

/** Figma's icon stroke, in px. Figma keeps it at every icon size: a 16 px icon still has 1.5. */
const STROKE = 1.5;

/**
 * Wraps a Tabler outline icon so it behaves like the generated Figma icons: 1.5 px strokes at
 * every size, `title` as its accessible name (hidden from screen readers without one) and a
 * `data-icon` attribute. Most generated icons are made with it; use it for any other Tabler icon:
 *
 *   import { IconRocket } from "@tabler/icons-react";
 *   export const RocketIcon = fromTabler("rocket", IconRocket);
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
    const stroke = typeof size === "number" ? (STROKE * 24) / size : STROKE;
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
