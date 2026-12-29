import { render, screen } from "@testing-library/react";
import { ThemeProvider } from "@mui/material/styles";
import { createWizTheme, spaceValue } from "../theme";
import { WizFilterDropdown } from "./WizFilterDropdown";

// Records the offset WizFilterDropdown hands to WizDropdownMenu.
const offsets: Array<number | undefined> = [];
vi.mock("../WizDropdownMenu", () => ({
  WizDropdownMenu: ({ offset, children }: { offset?: number; children?: React.ReactNode }) => {
    offsets.push(offset);
    return <div role="menu">{children}</div>;
  },
}));

// A plain row: the mocked menu has no MenuList for WizMenuItem.
const rows = <div role="menuitem">Under $50</div>;

/** The light theme with component/sm (desktop) set to `px`. */
function themeWithGap(px: number) {
  const theme = createWizTheme("light");
  const spacing = {
    ...theme.wiz.spacing,
    desktop: { ...theme.wiz.spacing.desktop, "component/sm": px },
  };
  return { ...theme, wiz: { ...theme.wiz, spacing } } as typeof theme;
}

describe("WizFilterDropdown menu gap", () => {
  beforeEach(() => {
    offsets.length = 0;
  });

  it("gives WizDropdownMenu the component/sm spacing as its offset", () => {
    const theme = createWizTheme("light");
    render(
      <ThemeProvider theme={theme}>
        <WizFilterDropdown label="Price" open>
          {rows}
        </WizFilterDropdown>
      </ThemeProvider>,
    );
    expect(offsets.at(-1)).toBe(spaceValue(theme, "desktop", "component/sm"));
    expect(offsets.at(-1)).toBe(8);
  });

  it("follows a theme override, on both menu paths", () => {
    render(
      <ThemeProvider theme={themeWithGap(12)}>
        <WizFilterDropdown label="Price" open>
          {rows}
        </WizFilterDropdown>
        <WizFilterDropdown label="Brand" open menu={<div data-testid="custom" />} />
      </ThemeProvider>,
    );
    expect(offsets.at(-1)).toBe(12);
    const wrap = screen.getByTestId("custom").parentElement as HTMLElement;
    expect(getComputedStyle(wrap).top).toBe("calc(100% + 12px)");
  });
});
