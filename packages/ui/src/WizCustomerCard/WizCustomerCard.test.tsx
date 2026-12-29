import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WizCustomerCard } from "./WizCustomerCard";

const setup = (ui: React.ReactElement) => render(ui);

const BASE = {
  name: "Brass House Traders",
  code: "CUS-10482",
  address: "14, 2nd Cross, Indiranagar, Bengaluru",
  orders: "8 orders",
  quotes: "12 quotes",
  drafts: "1 draft",
};

describe("WizCustomerCard", () => {
  it("is a group named by the customer's heading", () => {
    setup(<WizCustomerCard {...BASE} />);
    const heading = screen.getByRole("heading", { level: 3, name: "Brass House Traders" });
    expect(heading).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Brass House Traders" })).toBeInTheDocument();
  });

  it("names Cart and View after the customer and calls their handlers", async () => {
    const onCart = vi.fn();
    const onView = vi.fn();
    setup(<WizCustomerCard {...BASE} onCart={onCart} onView={onView} />);
    await userEvent.click(
      screen.getByRole("button", { name: "Start a cart for Brass House Traders" }),
    );
    await userEvent.click(screen.getByRole("button", { name: "Open Brass House Traders" }));
    expect(onCart).toHaveBeenCalledTimes(1);
    expect(onView).toHaveBeenCalledTimes(1);
  });

  it("leaves out the actions it has no handler for", () => {
    setup(<WizCustomerCard {...BASE} onView={() => {}} />);
    expect(screen.queryByRole("button", { name: /Start a cart/ })).toBeNull();
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });

  it("reads the stats as a list with commas and hides the dots", () => {
    const { container } = setup(<WizCustomerCard {...BASE} />);
    const stats = container.querySelector(".stats")!;
    expect(stats.textContent).toBe("8 orders, 12 quotes, 1 draft");
    expect(stats.querySelectorAll('.dot[aria-hidden="true"]')).toHaveLength(2);
  });

  it("hides the avatar from screen readers and shows the badge", () => {
    const { container } = setup(<WizCustomerCard {...BASE} badge="Prospect" />);
    expect(container.querySelector(".avatar")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("Prospect")).toBeInTheDocument();
  });

  it("takes business initials from the first two words", () => {
    const { container, rerender } = setup(<WizCustomerCard name="Brass House Traders" />);
    expect(container.querySelector(".avatar")).toHaveTextContent("BH");
    rerender(<WizCustomerCard name="Oak & Iron Co." />);
    expect(container.querySelector(".avatar")).toHaveTextContent("OI");
  });

  it("drops the avatar and missing lines", () => {
    const { container } = setup(<WizCustomerCard name="Oak & Iron Co." avatar={false} />);
    expect(container.querySelector(".avatar")).toBeNull();
    expect(container.querySelector(".code")).toBeNull();
    expect(container.querySelector(".stats")).toBeNull();
  });
});
