import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { styled, useTheme } from "@mui/material/styles";
import { color, corner, space, textStyle, type PaletteToken } from "../theme";
import { iconFigmaNames, iconNames, iconRegistry, type IconName } from "./generated";

const meta: Meta = { title: "Foundations/Icons", parameters: { layout: "padded" } };
export default meta;

const Grid = styled("div")(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(132px, 1fr))",
  gap: space(theme, "desktop", "component/sm"),
  color: color(theme, "icon/primary"),
}));
const Cell = styled("figure")(({ theme }) => ({
  margin: 0,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: space(theme, "desktop", "component/sm"),
  padding: space(theme, "desktop", "component/md"),
  borderRadius: corner(theme, "md"),
  border: `1px solid ${color(theme, "border/hairline")}`,
  background: color(theme, "background/surface"),
  "& figcaption": {
    ...textStyle(theme, "Mono/XS/Regular"),
    color: color(theme, "text/secondary"),
    textAlign: "center",
    wordBreak: "break-word",
  },
}));
const Search = styled("input")(({ theme }) => ({
  ...textStyle(theme, "Text/SM/Regular"),
  width: 320,
  padding: `${space(theme, "desktop", "component/sm")} ${space(theme, "desktop", "component/md")}`,
  marginBottom: space(theme, "desktop", "component/lg"),
  borderRadius: corner(theme, "md"),
  border: `1px solid ${color(theme, "border/default")}`,
  background: color(theme, "background/surface"),
  color: color(theme, "text/primary"),
}));

export const All: StoryObj = {
  name: "All icons",
  render: function All() {
    const [q, setQ] = useState("");
    const shown = iconNames.filter((n) => n.includes(q.trim().toLowerCase()));
    return (
      <div>
        <Search
          aria-label="Filter icons"
          placeholder={`Filter ${iconNames.length} icons`}
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <Grid>
          {shown.map((n) => {
            const Icon = iconRegistry[n];
            return (
              <Cell key={n} title={iconFigmaNames[n]}>
                <Icon />
                <figcaption>{n}</figcaption>
              </Cell>
            );
          })}
        </Grid>
      </div>
    );
  },
};

/**
 * One icon at its Figma size, used by the visual-diff script (`?args=name:plus;tone:secondary`).
 * `tone` picks the palette/icon/* token the Figma master is drawn with. (Storybook URL args
 * cannot contain "/", hence the short name.)
 */
export const One: StoryObj<{ name: IconName; tone: "primary" | "secondary" | "brand" }> = {
  args: { name: "plus", tone: "primary" },
  argTypes: {
    name: { control: "select", options: iconNames },
    tone: { control: "select", options: ["primary", "secondary", "brand"] },
  },
  parameters: { layout: "fullscreen" },
  render: function One({ name, tone }) {
    const theme = useTheme();
    const Icon = iconRegistry[name];
    return (
      <span
        style={{ display: "inline-flex", color: color(theme, `icon/${tone}` as PaletteToken) }}
        data-visual-target
      >
        <Icon />
      </span>
    );
  },
};
