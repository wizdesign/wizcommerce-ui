import { forwardRef } from "react";
import type { WizIconProps } from "./createIcon";
import { iconRegistry, type IconName } from "./generated";

export interface WizIconByNameProps extends WizIconProps {
  name: IconName;
}

/** Renders a Figma icon by name. Components use this for every `icon?: IconName` prop. */
export const WizIcon = forwardRef<SVGSVGElement, WizIconByNameProps>(function WizIcon(
  { name, ...rest },
  ref,
) {
  const Icon = iconRegistry[name];
  return <Icon ref={ref} {...rest} />;
});
