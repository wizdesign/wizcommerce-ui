import { render } from "@testing-library/react";
import { WizIcon } from "./WizIcon";
import { iconNames } from "./generated";

describe("icons", () => {
  it("has every icon from the Figma Iconography page, including stop", () => {
    expect(iconNames.length).toBe(236);
    expect(iconNames).toContain("stop");
  });
  it("is decorative by default and named when given a title", () => {
    const { container, rerender } = render(<WizIcon name="plus" />);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    rerender(<WizIcon name="plus" title="Add" />);
    expect(container.querySelector("svg")).toHaveAttribute("role", "img");
    expect(container.querySelector("svg")).toHaveAttribute("aria-label", "Add");
  });
  it("draws strokes in currentColor", () => {
    const { container } = render(<WizIcon name="plus" />);
    expect(container.querySelector("path")).toHaveAttribute("stroke", "currentColor");
  });
});
