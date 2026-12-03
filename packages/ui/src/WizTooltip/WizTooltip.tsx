import { cloneElement, forwardRef } from "react";
import Tooltip from "@mui/material/Tooltip";
import { styled } from "@mui/material/styles";
import { color, corner, insideStroke, omitProps, space, textStyle } from "../theme";
import type { SpaceToken, TextStyleName } from "../theme";
import type {
  WizTooltipBubbleProps,
  WizTooltipProps,
  WizTooltipSize,
} from "./WizTooltip.types";

const SIZE: Record<
  WizTooltipSize,
  { text: TextStyleName; padY: SpaceToken; padX: SpaceToken; maxWidth: number }
> = {
  // Figma binds raw spacing/1–4; the spacing/component aliases have the same values.
  sm: { text: "Text/XS/Medium", padY: "component/xs", padX: "component/sm", maxWidth: 240 },
  md: { text: "Text/SM/Medium", padY: "component/sm", padX: "component/md", maxWidth: 280 },
  lg: { text: "Text/MD/Medium", padY: "component/sm", padX: "component/lg", maxWidth: 320 },
};

const Bubble = styled("div", { shouldForwardProp: omitProps("size") })<{
  size: WizTooltipSize;
}>(({ theme, size }) => {
  const s = SIZE[size];
  return {
    ...textStyle(theme, s.text),
    ...insideStroke(theme, "border/bold"),
    boxSizing: "border-box",
    display: "inline-flex",
    width: "max-content",
    maxWidth: s.maxWidth,
    padding: `${space(theme, "desktop", s.padY)} ${space(theme, "desktop", s.padX)}`,
    borderRadius: corner(theme, "sm"),
    background: color(theme, "background/bold"),
    color: color(theme, "text/inverse"),
    textAlign: "left",
    overflowWrap: "break-word",
  };
});

/** The tooltip surface on its own (used for docs and visual tests). */
export const WizTooltipBubble = forwardRef<HTMLDivElement, WizTooltipBubbleProps>(
  function WizTooltipBubble({ text, size = "sm" }, ref) {
    return (
      <Bubble ref={ref} size={size}>
        {text}
      </Bubble>
    );
  },
);

/**
 * A short hint shown on hover or keyboard focus of its anchor. Escape closes it, the pointer
 * can move onto it, and it stays until the pointer leaves or focus moves (WCAG 1.4.13).
 */
export function WizTooltip({
  text,
  size = "sm",
  children,
  asLabel = false,
  placement = "top",
  delay = 500,
  open,
  onOpenChange,
}: WizTooltipProps) {
  return (
    <Tooltip
      title={<WizTooltipBubble text={text} size={size} />}
      placement={placement}
      enterDelay={delay}
      enterNextDelay={delay}
      // Describes the anchor (aria-describedby). As a label, the name is set on the anchor below
      // and no description is added, so the words are read once.
      describeChild={!asLabel}
      open={open}
      onOpen={onOpenChange && (() => onOpenChange(true))}
      onClose={onOpenChange && (() => onOpenChange(false))}
      slotProps={{
        // The bubble draws itself; MUI's own tooltip box only positions it.
        tooltip: { sx: { "&&&": { p: 0, m: 0, background: "none", maxWidth: "none" } } },
        popper: { modifiers: [{ name: "offset", options: { offset: [0, 4] } }] },
      }}
    >
      {asLabel ? cloneElement(children, { "aria-label": text }) : children}
    </Tooltip>
  );
}
