import { render, screen, within } from "@testing-library/react";
import { WizStatTile, WizStatTileGroup } from "./WizStatTile";

describe("WizStatTile", () => {
  it("reads label then value, with the dot hidden", () => {
    const { container } = render(<WizStatTile label="Completed" value={39} />);
    expect(container.firstElementChild).toHaveTextContent("Completed, 39");
    expect(container.querySelector("[aria-hidden='true']")).not.toBeNull();
  });

  it("is not focusable or a link", () => {
    render(<WizStatTile label="Open" value={5} status="warning" />);
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("shows 0 as a real count", () => {
    render(<WizStatTile label="Overdue" value={0} status="error" />);
    expect(screen.getByText("0")).toBeInTheDocument();
  });

  it("groups tiles as a labelled list", () => {
    render(
      <WizStatTileGroup label="Orders by status">
        <WizStatTile label="Completed" value={39} />
        <WizStatTile label="Open" value={5} status="warning" />
        <WizStatTile label="Overdue" value={52} status="error" />
      </WizStatTileGroup>,
    );
    const list = screen.getByRole("list", { name: "Orders by status" });
    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(3);
    // Explicit, so Safari keeps the list (and its name) despite list-style: none.
    expect(list).toHaveAttribute("role", "list");
    expect(items[0]).toHaveTextContent("Completed, 39");
  });
});
