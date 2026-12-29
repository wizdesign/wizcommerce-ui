import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { hidden, pick } from "../_story/controls";
import { WizChatHistoryItem } from "./WizChatHistoryItem";

const list = { width: 380, margin: 0, padding: 0 };

const meta: Meta<typeof WizChatHistoryItem> = {
  title: "Molecules/WizChatHistoryItem",
  component: WizChatHistoryItem,
  argTypes: {
    title: pick([
      "Pricing objection follow-up",
      "Pricing objection follow-up for the Preston pendant reorder",
      "Q4 catalogue summary",
    ]),
    time: pick(["12 minutes ago", "Yesterday", "24 Nov"]),
    dateTime: hidden,
    href: hidden,
    onClick: hidden,
    onRename: hidden,
    onDelete: hidden,
    menuLabel: hidden,
  },
  args: { title: "Pricing objection follow-up", time: "12 minutes ago", active: false },
  render: (args) => (
    <ul style={list}>
      <WizChatHistoryItem {...args} href="#chat" onRename={() => {}} onDelete={() => {}} />
    </ul>
  ),
};
export default meta;
type Story = StoryObj<typeof WizChatHistoryItem>;

export const Playground: Story = {};

interface Chat {
  id: string;
  title: string;
  time: string;
}

const CHATS: Chat[] = [
  { id: "1", title: "Reorder suggestions for Brass House", time: "2 hours ago" },
  {
    id: "2",
    title: "Pricing objection follow-up for the Preston pendant reorder",
    time: "4 hours ago",
  },
  { id: "3", title: "Q4 catalogue summary", time: "Yesterday" },
  { id: "4", title: "Freight terms for Oak & Iron", time: "24 Nov" },
];

/**
 * The WizPilot chat history: a `<nav>` of links, newest first. Click a chat to open it (Active);
 * hover or Tab to a row to reach its ⋮ menu.
 */
export const History: Story = {
  render: function History() {
    const [chats, setChats] = useState(CHATS);
    const [open, setOpen] = useState("1");
    return (
      <nav aria-label="Chat history" style={{ width: 380 }}>
        <ul style={{ ...list, display: "flex", flexDirection: "column", gap: 2 }}>
          {chats.map((chat) => (
            <WizChatHistoryItem
              key={chat.id}
              title={chat.title}
              time={chat.time}
              active={chat.id === open}
              href={`#chat-${chat.id}`}
              onClick={(e) => {
                e.preventDefault();
                setOpen(chat.id);
              }}
              onRename={() =>
                setChats((all) =>
                  all.map((x) =>
                    x.id === chat.id ? { ...x, title: `${x.title} (renamed)` } : x,
                  ),
                )
              }
              onDelete={() => setChats((all) => all.filter((x) => x.id !== chat.id))}
            />
          ))}
        </ul>
      </nav>
    );
  },
};
