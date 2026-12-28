import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WizChatHistoryItem } from "./WizChatHistoryItem";

const inList = (ui: React.ReactElement) => render(<ul>{ui}</ul>);

describe("WizChatHistoryItem", () => {
  it("is a list item whose link is named by the title, with a <time>", () => {
    inList(
      <WizChatHistoryItem
        title="Q4 catalogue summary"
        time="Yesterday"
        dateTime="2026-11-27"
        href="/c/1"
      />,
    );
    const link = screen.getByRole("link", { name: "Q4 catalogue summary" });
    expect(link.getAttribute("href")).toBe("/c/1");
    expect(link.hasAttribute("aria-current")).toBe(false);
    expect(screen.getByRole("listitem").querySelector("time")?.getAttribute("datetime")).toBe(
      "2026-11-27",
    );
  });

  it("marks the open chat aria-current=page", () => {
    inList(
      <WizChatHistoryItem title="Q4 catalogue summary" time="Yesterday" href="/c/1" active />,
    );
    expect(screen.getByRole("link").getAttribute("aria-current")).toBe("page");
  });

  it("is a button when there's no href", () => {
    const onClick = vi.fn();
    inList(
      <WizChatHistoryItem title="Q4 catalogue summary" time="Yesterday" onClick={onClick} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Q4 catalogue summary" }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("has no menu without onRename or onDelete", () => {
    inList(<WizChatHistoryItem title="Q4 catalogue summary" time="Yesterday" href="/c/1" />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("names the ⋮ menu after the chat and offers Rename and Delete", () => {
    const onRename = vi.fn();
    const onDelete = vi.fn();
    inList(
      <WizChatHistoryItem
        title="Q4 catalogue summary"
        time="Yesterday"
        href="/c/1"
        onRename={onRename}
        onDelete={onDelete}
      />,
    );
    const menu = screen.getByRole("button", { name: "More actions for Q4 catalogue summary" });
    expect(menu.getAttribute("aria-haspopup")).toBe("menu");
    fireEvent.click(menu);
    expect(menu.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(screen.getByRole("menuitem", { name: "Rename" }));
    expect(onRename).toHaveBeenCalledOnce();
    expect(onDelete).not.toHaveBeenCalled();
  });
});
