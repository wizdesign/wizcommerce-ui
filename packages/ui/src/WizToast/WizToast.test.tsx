import { act, fireEvent, render, screen } from "@testing-library/react";
import { WizToast } from "./WizToast";

describe("WizToast", () => {
  afterEach(() => vi.useRealTimers());

  it("announces errors as alerts and successes as status", () => {
    const { rerender } = render(<WizToast type="error" message="Couldn't save." />);
    expect(screen.getByRole("alert")).toHaveTextContent("Couldn't save.");
    rerender(<WizToast type="success" message="Saved." />);
    expect(screen.getByRole("status")).toHaveTextContent("Saved.");
  });

  it("never takes focus when it appears", () => {
    render(
      <>
        <button type="button">Save</button>
        <WizToast
          message="Couldn't save."
          onClose={() => {}}
          action={{ label: "Retry", onClick: () => {} }}
        />
      </>,
    );
    screen.getByRole("button", { name: "Save" }).focus();
    expect(screen.getByRole("button", { name: "Save" })).toHaveFocus();
  });

  it("names the close button and reports why it closed", () => {
    const onClose = vi.fn();
    render(<WizToast message="Saved." type="success" onClose={onClose} />);
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onClose).toHaveBeenLastCalledWith("dismiss");
    fireEvent.keyDown(screen.getByRole("status"), { key: "Escape" });
    expect(onClose).toHaveBeenLastCalledWith("escape");
  });

  it("has no close button without onClose or when not dismissible", () => {
    const { rerender } = render(<WizToast message="Saved." />);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(<WizToast message="Saved." onClose={() => {}} dismissible={false} />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("runs the action", () => {
    const onClick = vi.fn();
    render(
      <WizToast message="Order deleted." type="success" action={{ label: "Undo", onClick }} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("hides after 6 s, or 10 s with an action", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const { rerender } = render(<WizToast message="Saved." onClose={onClose} />);
    act(() => vi.advanceTimersByTime(5999));
    expect(onClose).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onClose).toHaveBeenCalledWith("timeout");

    onClose.mockClear();
    rerender(
      <WizToast
        key="2"
        message="Deleted."
        onClose={onClose}
        action={{ label: "Undo", onClick: () => {} }}
      />,
    );
    act(() => vi.advanceTimersByTime(9999));
    expect(onClose).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onClose).toHaveBeenCalledWith("timeout");
  });

  it("pauses while hovered or focused, then restarts the full time", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    render(<WizToast message="Saved." onClose={onClose} />);
    const toast = screen.getByRole("alert");
    act(() => vi.advanceTimersByTime(5000));
    fireEvent.mouseEnter(toast);
    act(() => vi.advanceTimersByTime(20000));
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.mouseLeave(toast);
    act(() => vi.advanceTimersByTime(5999));
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.focus(screen.getByRole("button", { name: "Dismiss" }));
    act(() => vi.advanceTimersByTime(20000));
    expect(onClose).not.toHaveBeenCalled();
  });

  it("never hides itself when autoHideDuration is null", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    render(<WizToast message="Saved." onClose={onClose} autoHideDuration={null} />);
    act(() => vi.advanceTimersByTime(60000));
    expect(onClose).not.toHaveBeenCalled();
  });
});
