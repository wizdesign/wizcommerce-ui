import { render, screen } from "@testing-library/react";
import { WizPipelineStepper } from "./WizPipelineStepper";

const stages = ["Lead", "Qualified", "Sampling", "Proposal", "Negotiation", "Won", "Delivered"];

describe("WizPipelineStepper", () => {
  it("names the current stage in real text, read before the stage list", () => {
    const { container } = render(<WizPipelineStepper stages={stages} current={4} />);
    const label = screen.getByText("Current stage: Proposal");
    const list = screen.getByRole("list", { name: "Pipeline" });
    expect(label.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(container.querySelectorAll("button, a, [tabindex]")).toHaveLength(0);
  });

  it("marks only the current stage with aria-current=step", () => {
    render(<WizPipelineStepper stages={stages} current={4} />);
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(7);
    expect(items.map((li) => li.getAttribute("aria-current"))).toEqual([
      null,
      null,
      null,
      "step",
      null,
      null,
      null,
    ]);
  });

  it("says completed and skipped out loud on passed stages", () => {
    render(<WizPipelineStepper stages={stages} current={6} skipped={[2, 3]} />);
    const items = screen.getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("Lead, completed");
    expect(items[1]).toHaveTextContent("Qualified, skipped");
    expect(items[2]).toHaveTextContent("Sampling, skipped");
    expect(items[3]).toHaveTextContent("Proposal, completed");
    expect(items[5]).toHaveTextContent(/^Won$/);
    expect(items[6]).toHaveTextContent(/^Delivered$/);
  });

  it("ignores skipped stages at or after the current one", () => {
    render(<WizPipelineStepper stages={stages} current={3} skipped={[3, 5]} />);
    const items = screen.getAllByRole("listitem");
    expect(items[2]).toHaveAttribute("aria-current", "step");
    expect(items[4]).toHaveTextContent(/^Negotiation$/);
  });

  it("compact hides the label visually but keeps the summary for screen readers", () => {
    const { rerender } = render(
      <WizPipelineStepper stages={stages} current={3} size="compact" outcome="lost" />,
    );
    expect(screen.getByText("Lost at Sampling")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")[2]).toHaveTextContent("Sampling, lost");
    rerender(<WizPipelineStepper stages={stages} current={7} size="compact" outcome="won" />);
    expect(screen.getByText("Won", { selector: "p" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")[6]).toHaveTextContent("Delivered, completed");
  });

  it("puts a connector between stages, never after the last", () => {
    const { container } = render(<WizPipelineStepper stages={stages} current={1} />);
    const items = screen.getAllByRole("listitem");
    expect(container.querySelectorAll("li > span[aria-hidden]:last-child").length).toBe(6);
    expect(items[6]!.lastElementChild).toHaveClass("sr");
  });

  it("clamps an out-of-range current stage", () => {
    render(<WizPipelineStepper stages={stages} current={12} />);
    expect(screen.getByText("Current stage: Delivered")).toBeInTheDocument();
  });

  it("keeps list semantics for Safari with role=list", () => {
    render(<WizPipelineStepper stages={["Lead", "Proposal", "Won"]} current={2} />);
    expect(screen.getByRole("list", { name: "Pipeline" })).toHaveAttribute("role", "list");
  });
});
