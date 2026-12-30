import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WizDownloadNudge } from "./WizDownloadNudge";

describe("WizDownloadNudge", () => {
  it("announces Downloading as a status with a progress bar named after the file", () => {
    render(<WizDownloadNudge fileName="Deals_Export.xlsx" progress={40} />);
    expect(screen.getByRole("status")).toHaveTextContent("Downloading export…");
    const bar = screen.getByRole("progressbar", { name: "Downloading Deals_Export.xlsx" });
    expect(bar).toHaveAttribute("aria-valuenow", "40");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("offers Open file on Success and Retry download on Error, which is an alert", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    const { rerender } = render(
      <WizDownloadNudge state="success" fileName="a.xlsx" onAction={onAction} />,
    );
    await user.click(screen.getByRole("button", { name: "Open file" }));
    rerender(<WizDownloadNudge state="error" fileName="a.xlsx" onAction={onAction} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Download failed");
    await user.click(screen.getByRole("button", { name: "Retry download" }));
    expect(onAction).toHaveBeenCalledTimes(2);
  });

  it("never takes focus, and the close button is named Dismiss", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <>
        <button>Keep working</button>
        <WizDownloadNudge state="success" fileName="a.xlsx" onClose={onClose} />
      </>,
    );
    screen.getByRole("button", { name: "Keep working" }).focus();
    expect(screen.getByRole("button", { name: "Keep working" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onClose).toHaveBeenCalledWith("dismiss");
  });

  describe("timing", () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it("hides Success after 8 s, pausing while hovered", () => {
      const onClose = vi.fn();
      render(<WizDownloadNudge state="success" fileName="a.xlsx" onClose={onClose} />);
      const nudge = screen.getByRole("status");
      act(() => vi.advanceTimersByTime(5000));
      fireEvent.mouseEnter(nudge);
      act(() => vi.advanceTimersByTime(10000));
      expect(onClose).not.toHaveBeenCalled();
      fireEvent.mouseLeave(nudge);
      act(() => vi.advanceTimersByTime(7999));
      expect(onClose).not.toHaveBeenCalled();
      act(() => vi.advanceTimersByTime(1));
      expect(onClose).toHaveBeenCalledWith("timeout");
    });

    it("keeps Error and Downloading until dismissed", () => {
      const onClose = vi.fn();
      const { rerender } = render(
        <WizDownloadNudge state="error" fileName="a.xlsx" onClose={onClose} />,
      );
      act(() => vi.advanceTimersByTime(60000));
      rerender(<WizDownloadNudge state="downloading" fileName="a.xlsx" onClose={onClose} />);
      act(() => vi.advanceTimersByTime(60000));
      expect(onClose).not.toHaveBeenCalled();
    });
  });
});
