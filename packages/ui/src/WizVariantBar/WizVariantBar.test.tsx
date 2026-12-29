import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WizVariantBar } from "./WizVariantBar";

describe("WizVariantBar", () => {
  it("web: shows the count in a polite live region and a link named by its destination", async () => {
    const user = userEvent.setup();
    const onAddVariants = vi.fn();
    render(<WizVariantBar count="1/3 variants added" onAddVariants={onAddVariants} />);
    expect(screen.getByText("1/3 variants added")).toHaveAttribute("aria-live", "polite");
    await user.click(screen.getByRole("button", { name: "Add variants" }));
    expect(onAddVariants).toHaveBeenCalledOnce();
  });

  it("renders the link as an anchor when href is given", () => {
    render(<WizVariantBar count="0/3 variants added" href="/variants" />);
    expect(screen.getByRole("link", { name: "Add variants" })).toHaveAttribute(
      "href",
      "/variants",
    );
  });

  it("hides the link when showLink is off", () => {
    render(
      <WizVariantBar count="0/3 variants added" showLink={false} onAddVariants={() => {}} />,
    );
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("mobile: the whole bar is one button named with the destination and the count", async () => {
    const user = userEvent.setup();
    const onAddVariants = vi.fn();
    render(
      <WizVariantBar
        layout="mobile"
        count="0/3 variants added"
        onAddVariants={onAddVariants}
      />,
    );
    expect(screen.getAllByRole("button")).toHaveLength(1);
    const bar = screen.getByRole("button");
    expect(bar).toHaveAccessibleName("Add variants: 0/3 variants added");
    await user.click(bar);
    expect(onAddVariants).toHaveBeenCalledOnce();
  });

  it("complete: shows the finish text, no control", () => {
    render(
      <WizVariantBar status="complete" count="3/3 variants added" onAddVariants={() => {}} />,
    );
    expect(screen.getByText("All variants added")).toHaveAttribute("aria-live", "polite");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("keeps one live element when status turns complete, on both layouts", () => {
    for (const layout of ["web", "mobile"] as const) {
      const { container, rerender, unmount } = render(
        <WizVariantBar layout={layout} count="2/3 variants added" onAddVariants={() => {}} />,
      );
      const live = container.querySelector('[aria-live="polite"]');
      expect(live).toHaveTextContent("2/3 variants added");
      rerender(
        <WizVariantBar
          layout={layout}
          status="complete"
          count="3/3 variants added"
          onAddVariants={() => {}}
        />,
      );
      const after = container.querySelectorAll('[aria-live="polite"]');
      expect(after).toHaveLength(1);
      expect(after[0]).toBe(live);
      expect(live).toHaveTextContent("All variants added");
      // Mobile: the live text sits outside the button.
      if (layout === "mobile") expect(live!.closest("button")).toBeNull();
      unmount();
    }
  });

  it("has no control without href or onAddVariants", () => {
    const { rerender } = render(<WizVariantBar count="0/3 variants added" />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("link")).toBeNull();
    rerender(<WizVariantBar layout="mobile" count="0/3 variants added" />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("mobile: a chevron when it's a control, none with showLink off", () => {
    const { container, rerender } = render(
      <WizVariantBar layout="mobile" count="0/3 variants added" onAddVariants={() => {}} />,
    );
    expect(container.querySelectorAll("button svg")).toHaveLength(1);
    rerender(
      <WizVariantBar
        layout="mobile"
        count="0/3 variants added"
        showLink={false}
        onAddVariants={() => {}}
      />,
    );
    expect(screen.queryByRole("button")).toBeNull();
    expect(container.querySelectorAll("svg")).toHaveLength(0);
  });
});
