import { render, screen } from "@testing-library/react";
import CardHeader from "@mui/material/CardHeader";
import DialogTitle from "@mui/material/DialogTitle";
import Typography from "@mui/material/Typography";
import { ThemeProvider } from "@mui/material/styles";
import { wizSpace } from "./helpers";
import { createWizTheme, textStyleCss } from "./theme";
import { baseSpacing } from "@wiz-design/tokens";

describe("createWizTheme: stock MUI follows the design tokens", () => {
  const theme = createWizTheme("light");

  it("keeps MUI's 8 px theme.spacing(), fractions and negatives included", () => {
    expect(theme.spacing(2)).toBe("16px");
    expect(theme.spacing(1.5)).toBe("12px");
    expect(theme.spacing(-1)).toBe("-8px");
  });

  it("puts Figma's spacing scale on theme.wiz", () => {
    expect(theme.wiz.baseSpacing).toEqual(baseSpacing);
  });

  it("maps MUI's Typography variants onto Figma text styles by role", () => {
    expect(theme.typography.h1).toMatchObject(textStyleCss("Text/2XL/Semibold"));
    expect(theme.typography.h4).toMatchObject(textStyleCss("Text/MD/Semibold"));
    expect(theme.typography.body1).toMatchObject(textStyleCss("Text/MD/Regular"));
    expect(theme.typography.body2).toMatchObject(textStyleCss("Text/SM/Regular"));
    expect(theme.typography.button).toMatchObject(textStyleCss("Text/SM/Medium"));
  });

  it("keeps Recife out of MUI's standard variants", () => {
    const variants = [
      "h1",
      "h2",
      "h3",
      "h4",
      "h5",
      "h6",
      "subtitle1",
      "subtitle2",
      "body1",
      "body2",
      "button",
      "caption",
      "overline",
    ] as const;
    for (const v of variants) expect(theme.typography[v].fontFamily).not.toMatch(/Recife/);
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

  it("renders Figma-named variants as block elements, not <span>", () => {
    render(
      <ThemeProvider theme={theme}>
        <Typography variant="Text/SM/Regular">Body copy</Typography>
        <Typography variant="Mono/SM/Regular">SKU-1042</Typography>
        <Typography variant="Display/SM/Regular">Catalogue</Typography>
        <Typography variant="h2">Section</Typography>
      </ThemeProvider>,
    );
    expect(screen.getByText("Body copy").tagName).toBe("P");
    expect(screen.getByText("SKU-1042").tagName).toBe("P");
    expect(screen.getByText("Catalogue").tagName).toBe("DIV");
    expect(screen.getByText("Section").tagName).toBe("H2");
  });

  it("keeps DialogTitle and CardHeader titles above the body text", () => {
    render(
      <ThemeProvider theme={theme}>
        <DialogTitle>Delete 3 products?</DialogTitle>
        <CardHeader title="Spring collection" subheader="Updated 2 hours ago" />
      </ThemeProvider>,
    );
    const size = (style: Parameters<typeof textStyleCss>[0]) => {
      const s = textStyleCss(style);
      return { fontSize: s.fontSize, lineHeight: s.lineHeight, fontWeight: s.fontWeight };
    };
    expect(screen.getByText("Delete 3 products?")).toHaveStyle(size("Text/LG/Semibold"));

    // CardHeader styles its title and subheader from the root (`.root .MuiCardHeader-title`),
    // which out-specifies Typography's own class in a browser. jsdom's getComputedStyle ignores
    // specificity, so check the emitted rules instead.
    const rules = Array.from(document.styleSheets).flatMap((sheet) =>
      Array.from(sheet.cssRules),
    ) as CSSStyleRule[];
    const ruleFor = (className: string) => {
      const rule = rules.find((r) => r.selectorText?.endsWith(` .${className}`));
      if (!rule) throw new Error(`No descendant rule for .${className}`);
      const value = (property: string) => rule.style.getPropertyValue(property);
      return {
        fontSize: value("font-size"),
        lineHeight: value("line-height"),
        fontWeight: Number(value("font-weight")),
      };
    };
    expect(ruleFor("MuiCardHeader-title")).toEqual(size("Text/MD/Semibold"));
    expect(ruleFor("MuiCardHeader-subheader")).toEqual(size("Text/SM/Regular"));
  });
});

describe("wizSpace: Figma's spacing/n", () => {
  it("returns the Figma step in px", () => {
    baseSpacing.desktop.forEach((px, step) => expect(wizSpace(step)).toBe(`${px}px`));
    expect(wizSpace(4)).toBe("16px");
    expect(wizSpace(7)).toBe("32px");
  });

  it("warns and falls back to n × 4 px for a step Figma doesn't have", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(wizSpace(1.5)).toBe("6px");
    expect(wizSpace(11)).toBe("44px");
    expect(warn).toHaveBeenCalledTimes(2);
    warn.mockRestore();
  });
});
