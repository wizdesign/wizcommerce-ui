/* Unknown prop values (e.g. from API data or plain JavaScript) fall back to the default
   instead of crashing the page. */
import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import {
  WizAccordion,
  WizActionChip,
  WizAvatar,
  WizBadge,
  WizButton,
  WizCardBrand,
  WizGraphLines,
  WizGroupHeader,
  WizProgressBar,
  WizStatusIcon,
  WizStepperDot,
  WizTooltip,
} from "./index";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const bad = "not-a-real-value" as any;

const cases: [string, ReactElement][] = [
  ["WizButton", <WizButton label="Save" variant={bad} size={bad} surface={bad} />],
  ["WizBadge", <WizBadge label="Paid" type={bad} color={bad} size={bad} shape={bad} />],
  ["WizAvatar", <WizAvatar name="Tanya Thomas" size={bad} color={bad} />],
  ["WizActionChip", <WizActionChip action={bad} size={bad} />],
  ["WizCardBrand", <WizCardBrand brand={bad} />],
  ["WizGraphLines", <WizGraphLines trend={bad} tone={bad} />],
  ["WizProgressBar", <WizProgressBar value={50} variant={bad} size={bad} aria-label="Done" />],
  [
    "WizAccordion",
    <WizAccordion
      title="Shipping"
      device={bad}
      headingLevel={bad}
      action={{ label: "Edit", onClick: () => {} }}
    />,
  ],
  ["WizGroupHeader", <WizGroupHeader label="Today" count={bad} headingLevel={bad} />],
  ["WizStatusIcon", <WizStatusIcon state={bad} />],
  ["WizStepperDot", <WizStepperDot state={bad} color={bad} />],
  [
    "WizTooltip",
    <WizTooltip text="Hint" size={bad} open>
      <button type="button">Anchor</button>
    </WizTooltip>,
  ],
];

describe("unknown prop values", () => {
  it.each(cases)("%s falls back instead of crashing", (_, el) => {
    expect(() => render(el)).not.toThrow();
  });
});
