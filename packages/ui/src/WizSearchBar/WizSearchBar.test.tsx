import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { WizSearchBar } from "./WizSearchBar";

describe("WizSearchBar", () => {
  it("is a search box in a search landmark, named by its placeholder", () => {
    render(<WizSearchBar placeholder="Search products" />);
    expect(screen.getByRole("search")).toBeInTheDocument();
    expect(screen.getByRole("searchbox", { name: "Search products" })).toBeInTheDocument();
  });

  it("uses aria-label over the placeholder when given", () => {
    render(<WizSearchBar placeholder="Search" aria-label="Search customers" />);
    expect(screen.getByRole("searchbox", { name: "Search customers" })).toBeInTheDocument();
  });

  it("shows Clear only with a query; clearing keeps focus in the input", async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    render(<WizSearchBar placeholder="Search products" onClear={onClear} />);
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
    const box = screen.getByRole("searchbox");
    await user.type(box, "brass");
    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(box).toHaveValue("");
    expect(box).toHaveFocus();
    expect(onClear).toHaveBeenCalledOnce();
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
  });

  it("Enter searches and Esc clears", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    render(<WizSearchBar placeholder="Search products" onSearch={onSearch} />);
    const box = screen.getByRole("searchbox");
    await user.type(box, "lamp{Enter}");
    expect(onSearch).toHaveBeenCalledWith("lamp");
    await user.keyboard("{Escape}");
    expect(box).toHaveValue("");
  });

  it("ignores the Enter that confirms an IME composition", () => {
    const onSearch = vi.fn();
    render(
      <WizSearchBar
        placeholder="Search products"
        defaultValue="とうきょう"
        onSearch={onSearch}
      />,
    );
    const box = screen.getByRole("searchbox");
    fireEvent.keyDown(box, { key: "Enter", isComposing: true });
    expect(onSearch).not.toHaveBeenCalled();
    fireEvent.keyDown(box, { key: "Enter" });
    expect(onSearch).toHaveBeenCalledWith("とうきょう");
  });

  it("works controlled", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [q, setQ] = useState("chair");
      return <WizSearchBar placeholder="Search products" value={q} onValueChange={setQ} />;
    }
    render(<Controlled />);
    const box = screen.getByRole("searchbox");
    expect(box).toHaveValue("chair");
    await user.type(box, "s");
    expect(box).toHaveValue("chairs");
    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(box).toHaveValue("");
  });

  it("offers a named Search by image button on md only, after the input in tab order", async () => {
    const user = userEvent.setup();
    const onImageSearch = vi.fn();
    const { rerender } = render(
      <WizSearchBar placeholder="Search products" onImageSearch={onImageSearch} />,
    );
    await user.tab();
    expect(screen.getByRole("searchbox")).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Search by image" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onImageSearch).toHaveBeenCalledOnce();
    rerender(
      <WizSearchBar size="sm" placeholder="Search products" onImageSearch={onImageSearch} />,
    );
    expect(screen.queryByRole("button", { name: "Search by image" })).toBeNull();
  });

  it("disabled leaves the tab order", async () => {
    const user = userEvent.setup();
    render(<WizSearchBar placeholder="Search products" disabled defaultValue="x" />);
    await user.tab();
    expect(document.body).toHaveFocus();
  });
});
