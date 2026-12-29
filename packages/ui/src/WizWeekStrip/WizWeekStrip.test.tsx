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
});
