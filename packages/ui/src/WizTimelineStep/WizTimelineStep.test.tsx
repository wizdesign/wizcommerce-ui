import { render, screen, within } from "@testing-library/react";
import { WizTimelineStep } from "./WizTimelineStep";
import type { WizTimelineStepPosition } from "./WizTimelineStep.types";

function renderSteps(steps: [WizTimelineStepPosition, string][]) {
  return render(
    <ol>
      {steps.map(([position, label]) => (
        <WizTimelineStep key={label} position={position} label={label} />
      ))}
    </ol>,
  );
}

describe("WizTimelineStep", () => {
  it("renders each step as a list item whose text is the event and its date", () => {
    renderSteps([
      ["first", "Delivered on 1 Oct, 2023"],
      ["middle", "Out for delivery on 30 Sep, 2023"],
      ["last", "Tracking number added on 27 Sep, 2023"],
    ]);
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items.map((li) => li.textContent)).toEqual([
      "Delivered on 1 Oct, 2023",
      "Out for delivery on 30 Sep, 2023",
      "Tracking number added on 27 Sep, 2023",
    ]);
  });

  it("hides the dot and lines from screen readers", () => {
    renderSteps([["first", "Delivered on 1 Oct, 2023"]]);
    const rail = screen.getByRole("listitem").firstElementChild;
    expect(rail).toHaveAttribute("aria-hidden", "true");
  });

  it("draws the ring only on the first step", () => {
    renderSteps([
      ["first", "Delivered"],
      ["middle", "Out for delivery"],
      ["last", "Tracking number added"],
    ]);
    const parts = screen
      .getAllByRole("listitem")
      .map((li) => li.firstElementChild?.childElementCount);
    // First: spacer, ring (with the dot inside), line. Middle and last: line, dot, line.
    expect(parts).toEqual([3, 3, 3]);
    const firstRail = screen.getAllByRole("listitem")[0]?.firstElementChild;
    expect(firstRail?.children[1]?.childElementCount).toBe(1);
  });

  it("passes list item attributes through", () => {
    render(
      <ol>
        <WizTimelineStep position="middle" label="Shipped" data-testid="step" id="step-2" />
      </ol>,
    );
    expect(screen.getByTestId("step")).toHaveAttribute("id", "step-2");
  });
});
