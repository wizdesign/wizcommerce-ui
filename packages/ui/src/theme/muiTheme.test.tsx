import { render, screen } from "@testing-library/react";
import Typography from "@mui/material/Typography";
import { ThemeProvider } from "@mui/material/styles";
import { createWizTheme, textStyleCss } from "./theme";
import { baseSpacing } from "./tokens";

describe("createWizTheme: stock MUI follows the design tokens", () => {
  const theme = createWizTheme("light");

  it("theme.spacing(n) is Figma's spacing/n", () => {
    baseSpacing.desktop.forEach((px, step) => {
      expect(theme.spacing(step)).toBe(`${px}px`);
    });
    expect(theme.spacing(7)).toBe("32px");
  });

  it("maps MUI's Typography variants onto Figma text styles", () => {
    expect(theme.typography.h4).toMatchObject(textStyleCss("Display/SM/Regular"));
    expect(theme.typography.body1).toMatchObject(textStyleCss("Text/SM/Regular"));
    expect(theme.typography.button).toMatchObject(textStyleCss("Text/SM/Medium"));
  });

  it("offers every Figma text style as a Typography variant under its Figma name", () => {
    render(
      <ThemeProvider theme={theme}>
        <Typography variant="Text/LG/Semibold">Order summary</Typography>
      </ThemeProvider>,
    );
    const el = screen.getByText("Order summary");
    const expected = textStyleCss("Text/LG/Semibold");
    expect(el).toHaveStyle({
      fontSize: expected.fontSize,
      lineHeight: expected.lineHeight,
      fontWeight: expected.fontWeight,
    });
  });
});
