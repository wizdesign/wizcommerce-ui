import { render } from "@testing-library/react";
import { WizIcon } from "./WizIcon";
import { iconNames, type IconName } from "./generated";
import { PlusIcon } from "./generated/PlusIcon";
import { WaveIcon } from "./generated/WaveIcon";
import tablerMap from "../../../design-data/tabler-map.json";

// "plus" is drawn by Tabler, "wave" from Figma's geometry: both must behave the same.
const BOTH: IconName[] = ["plus", "wave"];

describe("icons", () => {
  it("has every live icon from the Figma Iconography page, including stop", () => {
    expect(iconNames.length).toBe(227);
    expect(iconNames).toContain("stop");
  });
  it("leaves out icons design retired in Figma (deprecated/…)", () => {
    for (const retired of ["visits", "grid-view", "arrow-back", "deprecated-visits"])
      expect(iconNames).not.toContain(retired);
    expect(iconNames).toContain("map-pin");
  });
  it("has the two kinds of icon these tests rely on", () => {
    expect(tablerMap.icons.plus.source).toBe("tabler");
    expect(tablerMap.icons.wave.source).toBe("figma");
  });
  it.each(BOTH)("%s is decorative by default and named when given a title", (name) => {
    const { container, rerender } = render(<WizIcon name={name} />);
    const svg = () => container.querySelector("svg");
    expect(svg()).toHaveAttribute("aria-hidden", "true");
    expect(svg()).toHaveAttribute("data-icon", name);
    rerender(<WizIcon name={name} title="Add" />);
    expect(svg()).toHaveAttribute("role", "img");
    expect(svg()).toHaveAttribute("aria-label", "Add");
    expect(svg()?.querySelector("title")).toHaveTextContent("Add");
  });
  it.each(BOTH)("%s draws in currentColor", (name) => {
    const { container } = render(<WizIcon name={name} />);
    const path = container.querySelector("path")!;
    const stroke = path.getAttribute("stroke") ?? path.closest("svg")!.getAttribute("stroke");
    expect(stroke).toBe("currentColor");
  });
  it("keeps Tabler strokes at 1.5 px whatever the size, as Figma does", () => {
    const { container, rerender } = render(<PlusIcon />);
    const svg = () => container.querySelector("svg")!;
    expect(svg()).toHaveAttribute("width", "24");
    expect(svg()).toHaveAttribute("stroke-width", "1.5");
    rerender(<PlusIcon size={16} />);
    expect(svg()).toHaveAttribute("stroke-width", "2.25"); // 2.25 units × 16/24 = 1.5 px
    rerender(<PlusIcon size={48} />);
    expect(svg()).toHaveAttribute("stroke-width", "0.75");
  });
  it("reads px strings for the Tabler stroke and keeps other units proportional", () => {
    const { container, rerender } = render(<PlusIcon size="16px" />);
    const svg = () => container.querySelector("svg")!;
    expect(svg()).toHaveAttribute("width", "16px");
    expect(svg()).toHaveAttribute("stroke-width", "2.25");
    rerender(<PlusIcon size="20" />);
    expect(svg()).toHaveAttribute("stroke-width", "1.8"); // 1.8 units × 20/24 = 1.5 px
    rerender(<PlusIcon size="1em" />);
    expect(svg()).toHaveAttribute("stroke-width", "1.5"); // 1.5 of 24 units, scaling with the icon
  });
  it("keeps Figma strokes at 1.5 px whatever the size", () => {
    const { container } = render(<WaveIcon size={16} />);
    const stroked = container.querySelector("[stroke-width]")!;
    expect(stroked).toHaveAttribute("stroke-width", "1.5");
    expect(stroked).toHaveAttribute("vector-effect", "non-scaling-stroke");
  });
});
