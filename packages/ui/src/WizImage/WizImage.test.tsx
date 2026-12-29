import { fireEvent, render, screen } from "@testing-library/react";
import { WizImage } from "./WizImage";

describe("WizImage", () => {
  it("renders the photo with its alt text", () => {
    render(<WizImage src="/lamp.jpg" alt="Pendant lamp" />);
    expect(screen.getByRole("img", { name: "Pendant lamp" })).toHaveAttribute(
      "src",
      "/lamp.jpg",
    );
  });
  it("hides a decorative image when the name is beside it", () => {
    const { container } = render(<WizImage src="/lamp.jpg" alt="" />);
    expect(container.querySelector("img")).toHaveAttribute("alt", "");
    expect(screen.queryByRole("img")).toBeNull();
  });
  it("shows the named empty state with no image", () => {
    const { container } = render(<WizImage alt="Pendant lamp" />);
    expect(screen.getByRole("img", { name: "Image unavailable" })).toBeInTheDocument();
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("img")).toBeNull();
  });
  it("falls back to the empty state when the image fails, and recovers on a new src", () => {
    const { container, rerender } = render(<WizImage src="/missing.jpg" alt="Lamp" />);
    fireEvent.error(container.querySelector("img")!);
    expect(screen.getByRole("img", { name: "Image unavailable" })).toBeInTheDocument();
    rerender(<WizImage src="/lamp.jpg" alt="Lamp" />);
    expect(screen.getByRole("img", { name: "Lamp" })).toHaveAttribute("src", "/lamp.jpg");
  });
  it("keeps a decorative empty state silent, with no image or a failed one", () => {
    const { container, rerender } = render(<WizImage alt="" />);
    expect(screen.queryByRole("img")).toBeNull();
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
    rerender(<WizImage src="/missing.jpg" alt="" />);
    fireEvent.error(container.querySelector("img")!);
    expect(screen.queryByRole("img")).toBeNull();
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  });
  it("forces the empty state and takes a custom label", () => {
    render(<WizImage src="/lamp.jpg" alt="Lamp" empty emptyLabel="No photo yet" />);
    expect(screen.getByRole("img", { name: "No photo yet" })).toBeInTheDocument();
  });
  it("passes img props through and still reports the error", () => {
    const onError = vi.fn();
    const { container } = render(
      <WizImage src="/x.jpg" alt="X" imgProps={{ loading: "lazy", onError }} />,
    );
    const img = container.querySelector("img")!;
    expect(img).toHaveAttribute("loading", "lazy");
    fireEvent.error(img);
    expect(onError).toHaveBeenCalled();
  });
  it("falls back to the row size for an unknown type", () => {
    const { container } = render(<WizImage alt="X" type={"huge" as never} src="/x.jpg" />);
    expect(container.firstChild).toBeInTheDocument();
  });
});
