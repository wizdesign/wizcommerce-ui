import { fireEvent, render, screen } from "@testing-library/react";
import { WizAvatar, colorFrom, initialsFrom } from "./WizAvatar";

describe("WizAvatar", () => {
  it("is named by the person's name and shows their initials", () => {
    render(<WizAvatar name="Tanya Thomas" />);
    expect(screen.getByRole("img", { name: "Tanya Thomas" })).toHaveTextContent("TT");
  });
  it("is hidden when the name is written next to it", () => {
    const { container } = render(<WizAvatar name="Tanya Thomas" decorative />);
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
  });
  it("falls back to initials when the photo fails", () => {
    const { container } = render(<WizAvatar name="Tanya Thomas" src="/missing.png" />);
    fireEvent.error(container.querySelector("img")!);
    expect(container.firstChild).toHaveTextContent("TT");
  });
  it("shows the person icon with no name or photo", () => {
    const { container } = render(<WizAvatar />);
    expect(container.querySelector("svg")).toBeInTheDocument();
  });
  it("derives initials and a stable colour", () => {
    expect(initialsFrom(" priya  ")).toBe("P");
    expect(initialsFrom("Ana de la Cruz")).toBe("AC");
    expect(colorFrom("Tanya Thomas")).toBe(colorFrom("Tanya Thomas"));
  });
});
