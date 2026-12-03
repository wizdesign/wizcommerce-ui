import { render, screen } from "@testing-library/react";
import { WizKeyValueRow } from "./WizKeyValueRow";

describe("WizKeyValueRow", () => {
  it("pairs the label and value as a term and its definition", () => {
    render(
      <dl>
        <WizKeyValueRow label="Payment terms" value="Net 30" />
      </dl>,
    );
    expect(screen.getByRole("term")).toHaveTextContent("Payment terms");
    expect(screen.getByRole("definition")).toHaveTextContent("Net 30");
  });
});
