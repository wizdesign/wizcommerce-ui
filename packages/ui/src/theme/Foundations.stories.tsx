import type { Meta, StoryObj } from "@storybook/react-vite";
import { styled, useTheme } from "@mui/material/styles";
import { color, corner, shadow, space, textStyle } from "./helpers";
import { useDensity } from "./density";
import {
  elevation,
  motion,
  palette,
  paletteAliases,
  radius,
  spacing,
  textStyles,
  type PaletteToken,
  type TextStyleName,
} from "@wizdesign/tokens";

const meta: Meta = { title: "Foundations/Tokens", parameters: { layout: "padded" } };
export default meta;
type Story = StoryObj;

const Page = styled("div")(({ theme }) => ({
  ...textStyle(theme, "Text/SM/Regular"),
  color: color(theme, "text/primary"),
  maxWidth: 1120,
}));
const H = styled("h2")(({ theme }) => ({
  ...textStyle(theme, "Text/LG/Semibold"),
  margin: `${space(theme, "desktop", "layout/sm")} 0 ${space(theme, "desktop", "component/md")}`,
}));
const Note = styled("p")(({ theme }) => ({
  ...textStyle(theme, "Text/SM/Regular"),
  color: color(theme, "text/secondary"),
  margin: `0 0 ${space(theme, "desktop", "component/lg")}`,
  maxWidth: 720,
}));
const Code = styled("code")(({ theme }) => ({ ...textStyle(theme, "Mono/XS/Regular") }));
const Muted = styled("span")(({ theme }) => ({
  ...textStyle(theme, "Mono/XS/Regular"),
  color: color(theme, "text/tertiary"),
}));

const groups = (keys: string[]) => {
  const g = new Map<string, string[]>();
  for (const k of keys) {
    const head = k.split("/")[0]!;
    g.set(head, [...(g.get(head) ?? []), k]);
  }
  return g;
};

const SwatchGrid = styled("div")(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
  gap: space(theme, "desktop", "component/md"),
  marginBottom: space(theme, "desktop", "layout/xs"),
}));
const Chip = styled("div")(({ theme }) => ({
  height: 48,
  borderRadius: corner(theme, "md"),
  border: `1px solid ${color(theme, "border/hairline")}`,
  marginBottom: space(theme, "desktop", "component/xs"),
}));

export const Colours: Story = {
  render: function Colours() {
    const theme = useTheme();
    const mode = theme.wiz.mode;
    const keys = Object.keys(palette.light) as PaletteToken[];
    return (
      <Page>
        <Note>
          Semantic colours in the {mode === "light" ? "Light" : "Dark (beta)"} mode. Switch Mode
          in the toolbar to see the other. Each swatch shows the code token, its value and the
          Figma variable it points at.
        </Note>
        {[...groups(keys)].map(([group, ks]) => (
          <section key={group}>
            <H>{group}</H>
            <SwatchGrid>
              {ks.map((k) => (
                <div key={k}>
                  <Chip style={{ background: palette[mode][k as PaletteToken] }} />
                  <Code>{k}</Code>
                  <br />
                  <Muted>
                    {palette[mode][k as PaletteToken]} ·{" "}
                    {paletteAliases[k as PaletteToken][mode]}
                  </Muted>
                </div>
              ))}
            </SwatchGrid>
          </section>
        ))}
      </Page>
    );
  },
};

const Row = styled("div")(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "220px 1fr",
  alignItems: "baseline",
  gap: space(theme, "desktop", "component/lg"),
  padding: `${space(theme, "desktop", "component/sm")} 0`,
  borderBottom: `1px solid ${color(theme, "border/hairline")}`,
}));

export const Typography: Story = {
  render: function Typography() {
    const theme = useTheme();
    const density = useDensity();
    return (
      <Page>
        <Note>
          Every Figma text style at the {density} density. Switch Density in the toolbar to see
          the Mobile sizes.
        </Note>
        {(Object.keys(textStyles) as TextStyleName[]).map((name) => {
          const s = textStyle(theme, name, density);
          return (
            <Row key={name}>
              <div>
                <Code>{name}</Code>
                <br />
                <Muted>
                  {String(s.fontSize)} / {String(s.lineHeight)} · {String(s.fontWeight)}
                </Muted>
              </div>
              <div style={s as React.CSSProperties}>Order #10482 ships Thursday</div>
            </Row>
          );
        })}
      </Page>
    );
  },
};

const Bar = styled("div")(({ theme }) => ({
  height: 16,
  background: color(theme, "primary/bg"),
  borderLeft: `2px solid ${color(theme, "primary/main")}`,
}));

const GROUPS = ["component", "layout", "page"];
const group = (token: string) => token.split("/")[0] ?? "";

export const SpacingAndRadius: Story = {
  name: "Spacing & radius",
  render: function SpacingAndRadius() {
    const theme = useTheme();
    const density = useDensity();
    return (
      <Page>
        <Note>
          spacing/component, spacing/layout and spacing/page at the {density} density.
          Components use these only, never the raw spacing/0–10 scale.
        </Note>
        <H>Spacing</H>
        {Object.entries(spacing[density])
          // Grouped (component, layout, page) and smallest first, whatever Figma's order is.
          .sort(
            ([a, x], [b, y]) => GROUPS.indexOf(group(a)) - GROUPS.indexOf(group(b)) || x - y,
          )
          .map(([k, v]) => (
            <Row key={k}>
              <div>
                <Code>{k}</Code> <Muted>{v}px</Muted>
              </div>
              <Bar style={{ width: v }} />
            </Row>
          ))}
        <H>Radius</H>
        <SwatchGrid>
          {Object.entries(radius[density]).map(([k, v]) => (
            <div key={k}>
              <Chip style={{ borderRadius: v, background: color(theme, "background/muted") }} />
              <Code>{k}</Code> <Muted>{v}px</Muted>
            </div>
          ))}
        </SwatchGrid>
      </Page>
    );
  },
};

const Card = styled("div")(({ theme }) => ({
  height: 96,
  borderRadius: corner(theme, "lg"),
  background: color(theme, "background/surface"),
  marginBottom: space(theme, "desktop", "component/sm"),
}));

export const ElevationAndMotion: Story = {
  name: "Elevation & motion",
  render: function ElevationAndMotion() {
    const theme = useTheme();
    return (
      <Page>
        <H>Elevation</H>
        <SwatchGrid>
          {Object.entries(elevation).map(([k, v]) => (
            <div key={k}>
              <Card style={{ boxShadow: shadow(theme, k as keyof typeof elevation) }} />
              <Code>elevation/{k}</Code>
              <br />
              <Muted>{v.css}</Muted>
            </div>
          ))}
        </SwatchGrid>
        <H>Motion</H>
        {Object.entries(motion).map(([group, values]) =>
          Object.entries(values).map(([k, v]) => (
            <Row key={group + k}>
              <Code>
                {group}/{k}
              </Code>
              <Muted>{v}</Muted>
            </Row>
          )),
        )}
      </Page>
    );
  },
};
