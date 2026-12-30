import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WizWeekStrip } from "./WizWeekStrip";

const start = new Date(2026, 6, 26);
const today = new Date(2026, 6, 29);

function Controlled(props: Partial<React.ComponentProps<typeof WizWeekStrip>>) {
  const [selected, setSelected] = useState<Date | null>(today);
  return (
    <WizWeekStrip
      weekStart={start}
      today={today}
      selected={selected}
      onSelect={setSelected}
      {...props}
    />
  );
}

describe("WizWeekStrip", () => {
  it("renders seven named options in a listbox, counting across the month end", () => {
    render(<Controlled />);
    expect(screen.getByRole("listbox", { name: "Week of 26 Jul" })).toBeInTheDocument();
    const days = screen.getAllByRole("option");
    expect(days).toHaveLength(7);
    expect(days[0]).toHaveAccessibleName("Sunday 26 July");
    expect(days[6]).toHaveAccessibleName("Saturday 1 August");
    expect(days[6]).toHaveTextContent("SAT01");
  });

  it("marks the selected day and today, with a single Tab stop", () => {
    render(<Controlled />);
    const days = screen.getAllByRole("option");
    expect(days[3]).toHaveAttribute("aria-selected", "true");
    expect(days[3]).toHaveAttribute("aria-current", "date");
    expect(days.filter((d) => d.tabIndex === 0)).toEqual([days[3]]);
  });

  it("moves and selects with the arrow keys, Home and End, skipping disabled days", async () => {
    const user = userEvent.setup();
    render(<Controlled isDayDisabled={(d) => d.getDate() === 30} />);
    const days = screen.getAllByRole("option");
    await user.tab();
    expect(days[3]).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(days[5]).toHaveFocus();
    expect(days[5]).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{Home}");
    expect(days[0]).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(days[0]).toHaveFocus();
    await user.keyboard("{End}");
    expect(days[6]).toHaveAttribute("aria-selected", "true");
  });

  it("selects on click", async () => {
    const user = userEvent.setup();
    render(<Controlled />);
    await user.click(screen.getByRole("option", { name: "Monday 27 July" }));
    expect(screen.getByRole("option", { name: "Monday 27 July" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  it("keeps a Tab stop on today when the selection is in another week", () => {
    render(<WizWeekStrip weekStart={start} today={today} selected={new Date(2026, 7, 10)} />);
    const days = screen.getAllByRole("option");
    expect(days.every((d) => d.getAttribute("aria-selected") === "false")).toBe(true);
    expect(days.filter((d) => d.tabIndex === 0)).toEqual([days[3]]);
  });

  it("skips a selected day that can't be picked when choosing the Tab stop", () => {
    const sunday = (d: Date) => d.getDay() === 0;
    const { rerender } = render(
      <WizWeekStrip weekStart={start} today={today} selected={start} isDayDisabled={sunday} />,
    );
    let days = screen.getAllByRole("option");
    expect(days.filter((d) => d.tabIndex === 0)).toEqual([days[3]]);
    rerender(
      <WizWeekStrip weekStart={start} today={start} selected={start} isDayDisabled={sunday} />,
    );
    days = screen.getAllByRole("option");
    expect(days.filter((d) => d.tabIndex === 0)).toEqual([days[1]]);
  });

  it("leaves Alt, Ctrl and Cmd + arrow to the browser", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <WizWeekStrip weekStart={start} today={today} selected={today} onSelect={onSelect} />,
    );
    await user.tab();
    for (const mod of ["Alt", "Control", "Meta"]) {
      await user.keyboard(`{${mod}>}{ArrowRight}{/${mod}}`);
      await user.keyboard(`{${mod}>}{ArrowLeft}{/${mod}}`);
    }
    expect(onSelect).not.toHaveBeenCalled();
    await user.keyboard("{ArrowRight}");
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("shows the pager only when asked, outside the listbox", async () => {
    const user = userEvent.setup();
    const prev = vi.fn();
    const next = vi.fn();
    const { rerender } = render(<WizWeekStrip weekStart={start} today={today} />);
    expect(screen.queryByRole("button", { name: "Next week" })).toBeNull();
    rerender(
      <WizWeekStrip
        weekStart={start}
        today={today}
        pager
        onPreviousWeek={prev}
        onNextWeek={next}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Previous week" }));
    await user.click(screen.getByRole("button", { name: "Next week" }));
    expect(prev).toHaveBeenCalledOnce();
    expect(next).toHaveBeenCalledOnce();
    expect(screen.getByRole("listbox")).not.toContainElement(
      screen.getByRole("button", { name: "Next week" }),
    );
  });

  describe("phone layout", () => {
    // jsdom has no ResizeObserver: this one reports the strip's width once it's observed.
    let width = 343;
    const original = globalThis.ResizeObserver;
    beforeEach(() => {
      width = 343;
      globalThis.ResizeObserver = class {
        constructor(private cb: ResizeObserverCallback) {}
        observe() {
          this.cb([{ contentRect: { width } } as ResizeObserverEntry], this as never);
        }
        unobserve() {}
        disconnect() {}
      } as unknown as typeof ResizeObserver;
    });
    afterEach(() => {
      globalThis.ResizeObserver = original;
    });

    it("switches below 388 px with the pager on: no buttons, the month above, many weeks", () => {
      render(<Controlled pager />);
      expect(screen.queryByRole("button", { name: "Next week" })).toBeNull();
      expect(screen.getByText("July 2026")).toBeInTheDocument();
      const list = screen.getByRole("listbox", { name: "Choose a day" });
      const days = screen.getAllByRole("option");
      // 4 weeks before, this week and 8 after.
      expect(days).toHaveLength(13 * 7);
      expect(days[0]).toHaveAccessibleName("Sunday 28 June");
      expect(days.at(-1)).toHaveAccessibleName("Saturday 26 September");
      expect(list).not.toHaveAttribute("aria-live");
      expect(screen.getByText("July 2026")).not.toHaveAttribute("aria-live");
    });

    it("stays one week without the pager, or with room for it", () => {
      const { unmount } = render(<Controlled />);
      expect(screen.getAllByRole("option")).toHaveLength(7);
      unmount();
      width = 444;
      render(<Controlled pager />);
      expect(screen.getAllByRole("option")).toHaveLength(7);
      expect(screen.getByRole("button", { name: "Next week" })).toBeInTheDocument();
    });

    it("takes weeksBefore and weeksAfter, and grows to reach the selected day", () => {
      const { unmount } = render(<Controlled pager weeksBefore={1} weeksAfter={2} />);
      let days = screen.getAllByRole("option");
      expect(days).toHaveLength(4 * 7);
      expect(days[0]).toHaveAccessibleName("Sunday 19 July");
      unmount();
      render(
        <WizWeekStrip
          pager
          weekStart={start}
          today={today}
          selected={new Date(2026, 10, 3)}
          weeksBefore={0}
          weeksAfter={0}
        />,
      );
      days = screen.getAllByRole("option");
      expect(days[0]).toHaveAccessibleName("Sunday 26 July");
      expect(days.at(-1)).toHaveAccessibleName("Saturday 7 November");
      expect(screen.getByRole("option", { name: "Tuesday 3 November" })).toHaveAttribute(
        "aria-selected",
        "true",
      );
    });

    it("has one Tab stop, and Left/Right carry on into the next week", async () => {
      const user = userEvent.setup();
      const onNextWeek = vi.fn();
      render(<Controlled pager onNextWeek={onNextWeek} />);
      const stops = screen.getAllByRole("option").filter((o) => o.tabIndex === 0);
      expect(stops).toHaveLength(1);
      expect(stops[0]).toHaveAccessibleName("Wednesday 29 July");
      await user.tab();
      // Wed 29 → Thu 30 → Fri 31 → Sat 1 Aug → Sun 2 Aug, past the end of the week.
      await user.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}");
      const next = screen.getByRole("option", { name: "Sunday 2 August" });
      expect(next).toHaveFocus();
      expect(next).toHaveAttribute("aria-selected", "true");
      expect(onNextWeek).not.toHaveBeenCalled();
    });
  });
});
