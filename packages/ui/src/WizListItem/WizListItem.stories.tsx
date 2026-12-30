import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { hidden, pick } from "../_story/controls";
import { WizListItem } from "./WizListItem";

const list = { width: 380, margin: 0, padding: 0 };

const meta: Meta<typeof WizListItem> = {
  title: "Molecules/WizListItem",
  component: WizListItem,
  argTypes: {
    format: pick(["person", "detail", "status"]),
    badgeColor: pick(["green", "red", "yellow", "blue", "purple", "neutral"]),
    avatar: hidden,
    href: hidden,
    onClick: hidden,
  },
  args: {
    format: "person",
    title: "Riya Sharma",
    subtitle: "Head of purchasing",
    badge: "Decision maker",
    tag: "New",
    date: "27 Jul",
  },
  render: (args) => (
    <ul style={list}>
      <WizListItem {...args} />
    </ul>
  ),
};
export default meta;
type Story = StoryObj<typeof WizListItem>;

export const Playground: Story = {};

/** Person rows in a plain list. Each row is a link: click anywhere on it, or Tab to it. */
export const Contacts: Story = {
  render: () => (
    <ul style={list} aria-label="Contacts at Brass House Traders">
      <WizListItem
        title="Riya Sharma"
        subtitle="Head of purchasing"
        badge="Decision maker"
        href="#riya"
      />
      <WizListItem title="Arjun Mehta" subtitle="Store manager" href="#arjun" />
      <WizListItem title="Mira Joshi" subtitle="Accounts" href="#mira" />
    </ul>
  ),
};

/** Status rows stack with dividers, the last row without one. */
export const Statuses: Story = {
  render: () => (
    <ul style={list} aria-label="Accounts">
      <WizListItem format="status" title="Priya Raman" badge="Active" divider />
      <WizListItem format="status" title="Ethan Cole" badge="Active" divider />
      <WizListItem
        format="status"
        title="Sophia Nguyen"
        badge="Inactive"
        badgeColor="neutral"
      />
    </ul>
  ),
};

/** Detail rows: a title, an inline badge before the subtitle, and a tag over a date. */
export const Records: Story = {
  render: () => (
    <ul style={list} aria-label="Recent accounts">
      <WizListItem
        format="detail"
        title="Brass House Traders"
        badge="8 orders"
        subtitle="Last order 3 days ago"
        tag="New"
        date="24 Nov"
        onClick={() => {}}
        divider
      />
      <WizListItem
        format="detail"
        title="Oak & Iron Co."
        badge="Due"
        badgeColor="yellow"
        subtitle="Quote sent"
        tag="Due"
        date="28 Nov"
        onClick={() => {}}
      />
    </ul>
  ),
};

const PEOPLE = [
  { id: "riya", title: "Riya Sharma", subtitle: "Head of purchasing" },
  { id: "arjun", title: "Arjun Mehta", subtitle: "Store manager" },
  { id: "mira", title: "Mira Joshi", subtitle: "Accounts" },
];

/**
 * A single-choice picker: the list is a listbox and each row an option with a radio. Tab into
 * the list, move with Up and Down (Home and End jump), pick with Enter or Space, or click a row.
 */
export const Picker: Story = {
  render: function Picker() {
    const [picked, setPicked] = useState("riya");
    const [active, setActive] = useState(0);
    const rows = useRef<(HTMLLIElement | null)[]>([]);
    const move = (i: number) => {
      const next = (i + PEOPLE.length) % PEOPLE.length;
      setActive(next);
      rows.current[next]?.focus();
    };
    const pickActive = () => setPicked(PEOPLE[active]?.id ?? picked);
    const onKeyDown = (e: KeyboardEvent) => {
      const keys: Record<string, () => void> = {
        ArrowDown: () => move(active + 1),
        ArrowUp: () => move(active - 1),
        Home: () => move(0),
        End: () => move(PEOPLE.length - 1),
        Enter: pickActive,
        " ": pickActive,
      };
      const run = keys[e.key];
      if (run) {
        e.preventDefault();
        run();
      }
    };
    return (
      <ul style={list} role="listbox" aria-label="Send the quote to" onKeyDown={onKeyDown}>
        {PEOPLE.map((p, i) => (
          <WizListItem
            key={p.id}
            ref={(el) => {
              rows.current[i] = el;
            }}
            title={p.title}
            subtitle={p.subtitle}
            radio
            selected={picked === p.id}
            tabIndex={i === active ? 0 : -1}
            onFocus={() => setActive(i)}
            onClick={() => setPicked(p.id)}
          />
        ))}
      </ul>
    );
  },
};
