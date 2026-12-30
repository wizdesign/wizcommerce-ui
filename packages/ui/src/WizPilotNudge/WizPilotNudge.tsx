"use client";

import { forwardRef, type FocusEvent } from "react";
import { styled, type Theme } from "@mui/material/styles";
import { ChevronDownIcon } from "@wizdesign/icons/ChevronDownIcon";
import { ChevronRightIcon } from "@wizdesign/icons/ChevronRightIcon";
import { WizPilotIcon } from "@wizdesign/icons/WizPilotIcon";
import { XIcon } from "@wizdesign/icons/XIcon";
import { color as c, corner, focusRing, omitProps, shadow, space, textStyle } from "../theme";
import { WizButton } from "../WizButton";
import { WizDivider } from "../WizDivider";
import type { WizPilotNudgeProps, WizPilotNudgeType } from "./WizPilotNudge.types";

type Layout = "insight" | "friction" | "query-web" | "query-mobile" | "suggestions";

/**
 * The two soft WizPilot glows behind the content, measured from each Figma variant: the warm
 * (purple) one anchored to the left edge, the primary (orange) one to the right edge. Figma draws
 * them as rotated radial-gradient ellipses at 40 % opacity; here they're axis-aligned ellipses
 * (x, y = centre; rx, ry = radii) in token colours.
 */
const GLOWS: Record<
  Layout,
  { warm: [number, number, number, number]; primary: [number, number, number, number] }
> = {
  insight: { warm: [53, 27, 356, 190], primary: [142, 71, 233, 224] },
  friction: { warm: [103, -121, 190, 208], primary: [105, 136, 204, 224] },
  "query-web": { warm: [288, -45, 356, 190], primary: [165, 80, 204, 224] },
  "query-mobile": { warm: [121, 11, 230, 123], primary: [48, 99, 204, 224] },
  suggestions: { warm: [121, -5, 230, 123], primary: [88, 83, 204, 224] },
};

const fade = (colour: string, percent: number) =>
  `color-mix(in srgb, ${colour} ${percent}%, transparent)`;

function glows(theme: Theme, layout: Layout): string {
  const { warm, primary } = GLOWS[layout];
  const purple = c(theme, "secondary/main");
  // Figma's warm centre (#b85fe3) sits half-way between secondary/main and secondary/light.
  const lilac = `color-mix(in srgb, ${purple}, ${c(theme, "secondary/light")})`;
  const orange = c(theme, "primary/main");
  // Figma: stop alphas 16 % → 7 % (warm) and 13 % → 8 % (primary), on a layer at 40 % opacity.
  return [
    `radial-gradient(${warm[2]}px ${warm[3]}px at ${warm[0]}px ${warm[1]}px, ${fade(lilac, 6.4)}, ${fade(purple, 2.8)} 55%, transparent)`,
    `radial-gradient(${primary[2]}px ${primary[3]}px at calc(100% - ${primary[0]}px) ${primary[1]}px, ${fade(orange, 5.2)}, ${fade(orange, 3.2)} 55%, transparent)`,
  ].join(", ");
}

const Card = styled("section", { shouldForwardProp: omitProps("layout") })<{ layout: Layout }>(
  ({ theme, layout }) => {
    const web = layout === "insight" || layout === "friction" || layout === "query-web";
    return {
      // Figma counts this border in the layout: the content starts 1 px + the padding in.
      border: `1px solid ${c(theme, "border/hairline")}`,
      position: "relative",
      boxSizing: "border-box",
      display: "flex",
      flexDirection: web ? "row" : "column",
      alignItems: web ? "center" : "stretch",
      gap: space(theme, "desktop", web ? "component/xl" : "component/md"),
      width: "100%",
      overflow: "hidden",
      padding:
        layout === "query-mobile"
          ? `${space(theme, "desktop", "component/lg")} 0 ${space(theme, "desktop", "component/lg")} ${space(theme, "desktop", "component/lg")}`
          : `${space(theme, "desktop", "component/lg")} ${space(theme, "desktop", "component/xl")}`,
      backgroundColor: c(theme, "background/surface"),
      backgroundImage: glows(theme, layout),
      backgroundRepeat: "no-repeat",
      ...(layout === "suggestions"
        ? {}
        : { borderRadius: corner(theme, "sm"), boxShadow: shadow(theme, "4") }),
    };
  },
);

/** Suggestions: the card hangs under a Close tab, so the tab sits outside its clipping. */
const SuggestionsRoot = styled("div")(({ theme }) => ({
  position: "relative",
  width: "100%",
  boxShadow: shadow(theme, "3"),
}));

const Lead = styled("div", { shouldForwardProp: omitProps("grow") })<{ grow: boolean }>(
  ({ theme, grow }) => ({
    display: "flex",
    alignItems: "center",
    gap: space(theme, "desktop", "component/md"),
    flex: grow ? "1 1 auto" : "0 1 auto",
    minWidth: 0,
  }),
);

const Badge = styled("span", { shouldForwardProp: omitProps("round") })<{ round: boolean }>(
  ({ theme, round }) => ({
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flex: "none",
    width: 28,
    height: 28,
    borderRadius: corner(theme, round ? "2xl" : "sm"),
    backgroundColor: c(theme, "background/bold"),
  }),
);

/** Title over body. Figma: 2 px apart (no spacing token that small), 4 on the mobile Query strip. */
const Texts = styled("div", { shouldForwardProp: omitProps("roomy") })<{ roomy: boolean }>(
  ({ theme, roomy }) => ({
    display: "flex",
    flexDirection: "column",
    gap: roomy ? space(theme, "desktop", "component/xs") : 2,
    minWidth: 0,
  }),
);

const Title = styled("p", { shouldForwardProp: omitProps("small") })<{ small: boolean }>(
  ({ theme, small }) => ({
    ...textStyle(theme, small ? "Text/XS/Medium" : "Text/SM/Medium"),
    margin: 0,
    color: c(theme, "text/primary"),
  }),
);

const Body = styled("p")(({ theme }) => ({
  ...textStyle(theme, "Text/XS/Regular"),
  margin: 0,
  color: c(theme, "text/secondary"),
}));

/**
 * Prompts scroll sideways when they don't fit; 4 px of padding keeps focus rings unclipped.
 * Figma puts web prompts 10 px apart, between the component/sm and /md tokens.
 */
const Prompts = styled("div", { shouldForwardProp: omitProps("grow", "wide") })<{
  grow: boolean;
  wide: boolean;
}>(({ theme, grow, wide }) => ({
  display: "flex",
  alignItems: "center",
  gap: wide ? 10 : space(theme, "desktop", "component/sm"),
  flex: grow ? "1 1 0" : "none",
  minWidth: 0,
  margin: -4,
  padding: 4,
  scrollPadding: 4,
  overflowX: "auto",
  scrollbarWidth: "none",
  "&::-webkit-scrollbar": { display: "none" },
  "& > *": { flex: "none" },
}));

const Divider = styled(WizDivider)({ alignSelf: "stretch", height: "auto" });

/** Figma draws a 16 px x; this keeps the doc's 24 px target without moving it (-4 px each side). */
const Dismiss = styled("button")(({ theme }) => ({
  ...focusRing(theme, { radius: "xs" }),
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  flex: "none",
  width: 24,
  height: 24,
  margin: -4,
  padding: 0,
  border: 0,
  borderRadius: corner(theme, "xs"),
  background: "none",
  color: c(theme, "icon/primary"),
  cursor: "pointer",
}));

const Header = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: space(theme, "desktop", "component/md"),
}));

const HeaderText = styled("div")({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  flex: "1 1 auto",
  minWidth: 0,
  gap: 8, // the title and menu never get closer than this
});

const Menu = styled("button")(({ theme }) => ({
  ...focusRing(theme, { radius: "xs" }),
  ...textStyle(theme, "Text/XS/Medium"),
  display: "inline-flex",
  alignItems: "center",
  gap: space(theme, "desktop", "component/xs"),
  flex: "none",
  padding: 0,
  border: 0,
  background: "none",
  color: c(theme, "text/primary"),
  cursor: "pointer",
}));

/** The tab's outline, from Figma's "Close Tab" vector (76 × 26). */
const TAB_PATH =
  "M 59.88 0 C 68.04 0 74.77 6.11 75.75 14 C 69.18 14.07 63.88 19.41 63.88 26 L 11.88 26 C 11.88 19.41 6.57 14.07 0 14 C 0.98 6.11 7.72 0 15.88 0 L 59.88 0 Z";

const Tab = styled("button")(({ theme }) => ({
  ...focusRing(theme, { radius: "sm" }),
  position: "absolute",
  top: -14,
  right: 25,
  zIndex: 1,
  width: 76,
  height: 26,
  padding: 0,
  border: 0,
  background: "none",
  cursor: "pointer",
  "& > span": {
    ...textStyle(theme, "Text/XS/Medium"),
    display: "flex",
    justifyContent: "center",
    paddingTop: 3,
    height: "100%",
    boxSizing: "border-box",
    clipPath: `path("${TAB_PATH}")`,
    background: `linear-gradient(90deg, ${c(theme, "secondary/main")} 5%, ${c(theme, "secondary/light")} 50%, ${c(theme, "secondary/main")} 97%)`,
    color: c(theme, "text/inverse"),
  },
}));

/** Keyboard focus on a prompt that's cut off scrolls the row just enough to show it. */
const showFocused = (e: FocusEvent<HTMLDivElement>) => {
  if (e.target !== e.currentTarget)
    e.target.scrollIntoView?.({ block: "nearest", inline: "nearest" });
};

function layoutOf(type: WizPilotNudgeType, device: "web" | "mobile"): Layout {
  if (type === "query-strip") return device === "mobile" ? "query-mobile" : "query-web";
  // Unknown values fall back to Insight rather than breaking the page.
  return type === "friction" || type === "suggestions" ? type : "insight";
}

/**
 * A small WizPilot prompt placed in context. It notices what someone is doing and offers a
 * ready-made question; one tap opens WizPilot with it filled in. Show at most one per screen,
 * next to what it talks about. It appears without moving focus and never opens chat on its own.
 */
export const WizPilotNudge = forwardRef<HTMLElement, WizPilotNudgeProps>(function WizPilotNudge(
  {
    type = "insight",
    device = "web",
    title,
    body,
    prompts,
    onDismiss,
    dismissLabel = "Dismiss",
    closeLabel = "Close",
    menuLabel = "Prompts",
    onMenuClick,
    "aria-label": ariaLabel = "WizPilot suggestions",
    ...rest
  },
  ref,
) {
  const layout = layoutOf(type, device);
  const mobile = layout === "query-mobile" || layout === "suggestions";
  // Figma: the first prompt is Primary with a chevron, except the mobile Query strip (all
  // Secondary) and Suggestions (no chevron).
  const buttons = prompts.map((p, i) => (
    <WizButton
      key={`${i}-${p.label}`}
      size="sm"
      variant={i === 0 && layout !== "query-mobile" ? "primary" : "secondary"}
      iconRight={i === 0 && layout !== "suggestions" ? ChevronRightIcon : undefined}
      label={p.label}
      onClick={p.onClick}
    />
  ));
  const badge = (
    <Badge round={layout === "suggestions"} aria-hidden>
      <WizPilotIcon size={14} />
    </Badge>
  );
  const texts =
    layout === "query-web" ? (
      <Title small={false}>{title}</Title>
    ) : (
      <Texts roomy={layout === "query-mobile"}>
        <Title small={false}>{title}</Title>
        {body != null && <Body>{body}</Body>}
      </Texts>
    );

  if (layout === "suggestions") {
    return (
      <SuggestionsRoot>
        {onDismiss && (
          <Tab type="button" onClick={onDismiss}>
            <span>{closeLabel}</span>
          </Tab>
        )}
        <Card ref={ref} layout={layout} aria-label={ariaLabel} {...rest}>
          <Header>
            {badge}
            <HeaderText>
              <Title small>{title}</Title>
              {onMenuClick && (
                <Menu type="button" onClick={onMenuClick}>
                  {menuLabel}
                  <ChevronDownIcon size={14} />
                </Menu>
              )}
            </HeaderText>
          </Header>
          <Prompts onFocus={showFocused} grow={false} wide={false}>
            {buttons}
          </Prompts>
        </Card>
      </SuggestionsRoot>
    );
  }

  return (
    <Card ref={ref} layout={layout} aria-label={ariaLabel} {...rest}>
      {mobile ? (
        <Header>
          {badge}
          {texts}
        </Header>
      ) : (
        <Lead grow={layout === "friction"}>
          {badge}
          {texts}
        </Lead>
      )}
      {(layout === "insight" || layout === "query-web") && <Divider orientation="vertical" />}
      <Prompts onFocus={showFocused} grow={!mobile && layout !== "friction"} wide={!mobile}>
        {buttons}
      </Prompts>
      {onDismiss && (layout === "insight" || layout === "friction") && (
        <Dismiss type="button" aria-label={dismissLabel} onClick={onDismiss}>
          <XIcon size={16} />
        </Dismiss>
      )}
    </Card>
  );
});
