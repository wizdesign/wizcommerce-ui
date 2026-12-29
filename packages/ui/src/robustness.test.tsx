/* Unknown prop values (e.g. from API data or plain JavaScript) fall back to the default
   instead of crashing the page. */
import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import MenuList from "@mui/material/MenuList";
import {
  WizAccordion,
  WizActionChip,
  WizAvatar,
  WizBadge,
  WizButton,
  WizCardBrand,
  WizFilterTree,
  WizGraphLines,
  WizGroupHeader,
  WizInput,
  WizPipelineStepper,
  WizStepper,
  WizDropdownMenu,
  WizMenuItem,
  WizPricingTable,
  WizPricingTier,
  WizProgressBar,
  WizMultiCartButton,
  WizViewToggle,
  WizQuantityStepper,
  WizSearchBar,
  WizSearchFilter,
  WizStatusIcon,
  WizStepperDot,
  WizTimelineStep,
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
  [
    "WizFilterTree",
    <WizFilterTree
      label="Category"
      items={[{ id: "a", label: "A", count: bad, children: bad }]}
    />,
  ],
  ["WizGraphLines", <WizGraphLines trend={bad} tone={bad} />],
  [
    "WizPipelineStepper",
    <WizPipelineStepper stages={["Lead", "Won"]} current={bad} outcome={bad} size={bad} />,
  ],
  ["WizStepper", <WizStepper label="Checkout" steps={["Details", "Review"]} current={bad} />],
  ["WizInput", <WizInput label="Company" variant={bad} size={bad} labelPlacement={bad} />],
  [
    "WizDropdownMenu",
    <WizDropdownMenu open anchorEl={document.body} onClose={() => {}} label="Menu" layout={bad}>
      <WizMenuItem>Rename</WizMenuItem>
    </WizDropdownMenu>,
  ],
  [
    "WizMenuItem",
    <MenuList>
      <WizMenuItem leading={bad} tone={bad}>
        Rename
      </WizMenuItem>
    </MenuList>,
  ],
  [
    "WizPricingTable",
    <WizPricingTable quantity={bad} announce={bad}>
      <WizPricingTier range={bad} price={bad} />
      <WizPricingTier range={undefined as never} price="$1" active={bad} />
    </WizPricingTable>,
  ],
  ["WizProgressBar", <WizProgressBar value={50} variant={bad} size={bad} aria-label="Done" />],
  [
    "WizViewToggle",
    <WizViewToggle
      aria-label="View"
      type={bad}
      size={bad}
      items={[{ value: "a", label: "A" }]}
    />,
  ],
  [
    "WizQuantityStepper",
    <WizQuantityStepper
      value={3}
      productName="Sofa"
      size={bad}
      shape={bad}
      min={-2}
      step={0}
    />,
  ],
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
  ["WizSearchBar", <WizSearchBar placeholder="Search" size={bad} />],
  ["WizSearchFilter", <WizSearchFilter filtersApplied={-3} placeholder="Search" />],
  ["WizMultiCartButton", <WizMultiCartButton count={-1} />],
  ["WizStatusIcon", <WizStatusIcon state={bad} />],
  ["WizStepperDot", <WizStepperDot state={bad} color={bad} />],
  [
    "WizTimelineStep",
    <ol>
      <WizTimelineStep position={bad} label="Shipped" />
    </ol>,
  ],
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
