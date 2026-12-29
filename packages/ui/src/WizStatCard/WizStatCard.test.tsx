import { render, screen } from "@testing-library/react";
import { CurrencyDollarIcon } from "@wizdesign/icons/CurrencyDollarIcon";
import { WizStatCard } from "./WizStatCard";

describe("WizStatCard", () => {
  it("is one link named by the label and the full value", () => {
    render(
      <WizStatCard
        label="Total revenue"
        value="₹4.24L"
        valueLabel="₹4.24 lakh"
        icon={CurrencyDollarIcon}
        href="/orders"
      />,
    );
    const link = screen.getByRole("link", { name: "Total revenue, ₹4.24 lakh" });
    expect(link).toHaveAttribute("href", "/orders");
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });

  it("hides the icon tile and shows the chevron on a link", () => {
    const { container } = render(
      <WizStatCard label="Total orders" value="128" icon={CurrencyDollarIcon} href="#" />,
    );
    expect(container.querySelector(".tile")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector(".chevron")).not.toBeNull();
  });

  it("is plain text with no chevron when there's no href", () => {
    const { container } = render(
      <WizStatCard label="Website carts" value="0" icon={CurrencyDollarIcon} />,
    );
    expect(screen.queryByRole("link")).toBeNull();
    expect(container.querySelector(".chevron")).toBeNull();
    expect(screen.getByText("0")).toBeInTheDocument();
  });

  it("lets the chevron be turned off on a link", () => {
    const { container } = render(
      <WizStatCard
        label="Drafts"
        value="5"
        icon={CurrencyDollarIcon}
        href="#"
        chevron={false}
      />,
    );
    expect(container.querySelector(".chevron")).toBeNull();
  });
});
