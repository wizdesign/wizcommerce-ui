import { render, screen } from "@testing-library/react";
import { ThemeProvider } from "@mui/material/styles";
import { createWizTheme } from "./theme";
import { DensityProvider, useDensity } from "./density";
import { corner, ease, focusRing, shadow, space, textStyle } from "./helpers";
import { palette } from "@wiz-design/tokens";

describe("createWizTheme", () => {
  it("maps semantic tokens onto MUI keys for each mode", () => {
    const light = createWizTheme("light");
    const dark = createWizTheme("dark");
    expect(light.palette.primary.main).toBe(palette.light["primary/main"]);
    expect(light.palette.background.paper).toBe(palette.light["background/surface"]);
    expect(dark.palette.text.primary).toBe(palette.dark["text/primary"]);
    expect(dark.wiz.mode).toBe("dark");
  });
});

describe("helpers", () => {
  const theme = createWizTheme("light");
  it("resolves spacing per density", () => {
    expect(space(theme, "desktop", "component/sm")).toBe("8px");
    expect(space(theme, "desktop", "page/margin")).toBe("40px");
    expect(space(theme, "mobile", "page/margin")).toBe("20px");
  });
  it("resolves radius and shadow", () => {
    expect(corner(theme, "md")).toBe("8px");
    expect(shadow(theme, "1")).toContain("0px 1px 2px");
  });
  it("resolves text styles per density", () => {
    expect(textStyle(theme, "Text/LG/Medium", "desktop")).toMatchObject({
      fontSize: "18px",
      lineHeight: "28px",
      fontWeight: 500,
    });
    expect(textStyle(theme, "Text/LG/Medium", "mobile")).toMatchObject({
      fontSize: "16px",
      lineHeight: "24px",
    });
  });
  it("draws the focus ring with border/focus on :focus-visible only", () => {
    const ring = focusRing(theme) as Record<string, Record<string, string>>;
    expect(ring["&:focus-visible::before"]?.border).toBe(
      `2px solid ${palette.light["border/focus"]}`,
    );
  });
  it("builds transitions from motion tokens", () => {
    expect(ease(theme, "color")).toBe("color 150ms cubic-bezier(0.4, 0, 0.2, 1) 0ms");
  });
});

describe("useDensity", () => {
  function Probe({ layout }: { layout?: "web" | "mobile" }) {
    return <span>{useDensity(layout)}</span>;
  }
  it("reads the provider, and a component's own layout prop wins", () => {
    render(
      <ThemeProvider theme={createWizTheme()}>
        <DensityProvider density="mobile">
          <Probe />
          <Probe layout="web" />
        </DensityProvider>
      </ThemeProvider>,
    );
    expect(screen.getByText("mobile")).toBeInTheDocument();
    expect(screen.getByText("desktop")).toBeInTheDocument();
  });
});
