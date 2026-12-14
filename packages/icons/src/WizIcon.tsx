import { forwardRef } from "react";
import type { WizIconProps } from "./createIcon";
import { iconRegistry, type IconName } from "./generated";

export interface WizIconByNameProps extends WizIconProps {
  name: IconName;
}

/**
 * Renders an icon by name, for icons chosen at runtime (from data, say). It includes every icon:
 * import single icons (`@wiz-design/icons/CheckIcon`) when the icon is known.
 */
export const WizIcon = forwardRef<SVGSVGElement, WizIconByNameProps>(function WizIcon(
  { name, ...rest },
  ref,
) {
  const Icon = iconRegistry[name];
  return <Icon ref={ref} {...rest} />;
});
