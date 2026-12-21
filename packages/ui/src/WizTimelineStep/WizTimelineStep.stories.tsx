import { useState } from "react";
import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { pick } from "../_story/controls";
import { WizButton } from "../WizButton";
import { WizTimelineStep } from "./WizTimelineStep";
import type { WizTimelineStepPosition } from "./WizTimelineStep.types";

const meta: Meta<typeof WizTimelineStep> = {
  title: "Molecules/WizTimelineStep",
  component: WizTimelineStep,
  parameters: { layout: "padded" },
};
export default meta;

/** Steps go in an `<ol>` with no gap and no list styling, so the rail joins up. */
function Timeline({ width = 480, children }: { width?: number; children: ReactNode }) {
  return <ol style={{ margin: 0, padding: 0, width }}>{children}</ol>;
}

/** First on top, last at the bottom, middles in between. */
function positionOf(i: number, count: number): WizTimelineStepPosition {
  return i === 0 ? "first" : i === count - 1 ? "last" : "middle";
}

function Events({ events, width }: { events: string[]; width?: number }) {
  return (
    <Timeline width={width}>
      {events.map((e, i) => (
        <WizTimelineStep key={e} position={positionOf(i, events.length)} label={e} />
      ))}
    </Timeline>
  );
}

export const Playground: StoryObj<typeof WizTimelineStep> = {
  argTypes: {
    position: pick(["first", "middle", "last"]),
    label: pick([
      "Delivered on 10/01/2023",
      "Out for delivery on 09/30/2023",
      "Tracking number added on 09/27/2023",
    ]),
  },
  args: { position: "first", label: "Delivered on 10/01/2023" },
  render: (args) => (
    <Timeline>
      <WizTimelineStep {...args} />
    </Timeline>
  ),
};

/** The three positions stacked: the rail joins with no gap. */
export const FirstMiddleLast: StoryObj = {
  render: () => (
    <Events
      events={[
        "Delivered on 10/01/2023",
        "Out for delivery on 09/30/2023",
        "Tracking number added on 09/27/2023",
      ]}
    />
  ),
};

/** Order tracking, newest first. */
export const OrderHistory: StoryObj = {
  render: () => (
    <Events
      events={[
        "Delivered on 12/01/2026",
        "Out for delivery on 11/30/2026",
        "Shipped from Atlanta on 11/28/2026",
        "Order confirmed on 11/26/2026",
      ]}
    />
  ),
};

/** A longer CRM feed: middles repeat between first and last. */
export const ActivityFeed: StoryObj = {
  render: () => (
    <Events
      events={[
        "Quote approved today",
        "Quote sent on 11/28/2026",
        "Follow-up call on 11/26/2026",
        "Samples shipped on 11/21/2026",
        "Deal created on 11/14/2026",
      ]}
    />
  ),
};

/** Two steps, first and last, still make a clean rail. */
export const TwoSteps: StoryObj = {
  render: () => <Events events={["Order placed today", "Quote created on 11/28/2026"]} />,
};

/** In a narrow column the labels wrap; the line below each dot grows so the rail stays joined. */
export const LongLabels: StoryObj = {
  render: () => (
    <Events
      width={240}
      events={[
        "Delivered to the loading dock at Hollis Home on 12/01/2026",
        "Out for delivery from the Atlanta distribution centre on 11/30/2026",
        "Tracking number added on 11/28/2026",
      ]}
    />
  ),
};

const NEW_EVENTS = [
  "Payment received on 12/03/2026",
  "Invoice sent on 12/02/2026",
  "Delivered on 12/01/2026",
];

/**
 * A live feed: new events land on top. The list is `aria-live="polite"`, so screen readers
 * announce each new event without moving focus.
 */
export const LiveFeed: StoryObj = {
  render: function LiveFeedStory() {
    const [events, setEvents] = useState([
      "Out for delivery on 11/30/2026",
      "Shipped from Atlanta on 11/28/2026",
      "Order confirmed on 11/26/2026",
    ]);
    const next = NEW_EVENTS[NEW_EVENTS.length - 1 - (events.length - 3)];
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 16, width: 480 }}>
        <ol aria-live="polite" style={{ margin: 0, padding: 0 }}>
          {events.map((e, i) => (
            <WizTimelineStep key={e} position={positionOf(i, events.length)} label={e} />
          ))}
        </ol>
        <div>
          <WizButton
            label="Add event"
            variant="secondary"
            size="sm"
            disabled={!next}
            onClick={() => next && setEvents([next, ...events])}
          />
        </div>
      </div>
    );
  },
};
