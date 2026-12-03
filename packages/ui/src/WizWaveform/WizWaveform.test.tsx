import { render } from "@testing-library/react";
import { WizWaveform } from "./WizWaveform";

describe("WizWaveform", () => {
  it("draws one bar per level, 2–22 px tall, hidden from screen readers", () => {
    const { container } = render(<WizWaveform levels={[0, 0.5, 1, 2]} />);
    const bars = container.querySelectorAll("i");
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
    expect([...bars].map((b) => b.style.height)).toEqual(["2px", "12px", "22px", "22px"]);
  });
});
