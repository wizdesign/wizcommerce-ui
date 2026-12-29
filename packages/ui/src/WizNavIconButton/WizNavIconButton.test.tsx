import { render, screen } from "@testing-library/react";
import { WizNavIconButton } from "./WizNavIconButton";
import { HeartIcon } from "@wizdesign/icons";

describe("WizNavIconButton", () => {
  it("is a named button that reports when it's on", () => {
    render(<WizNavIconButton icon={HeartIcon} aria-label="Wishlist" active />);
    expect(screen.getByRole("button", { name: "Wishlist" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});

describe("WizNavIconButton sizes", () => {
  it("draws xs 24, sm 32 and md 40 px, and falls back to md for an unknown size", () => {
    const { rerender } = render(<WizNavIconButton icon={HeartIcon} aria-label="W" size="xs" />);
    const box = () => getComputedStyle(screen.getByRole("button")).width;
    expect(box()).toBe("24px");
    rerender(<WizNavIconButton icon={HeartIcon} aria-label="W" size="sm" />);
    expect(box()).toBe("32px");
    rerender(<WizNavIconButton icon={HeartIcon} aria-label="W" size={"lg" as never} />);
    expect(box()).toBe("40px");
  });
});
