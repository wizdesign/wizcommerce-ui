import type { ReactNode } from "react";
import { CardsIcon } from "@wizdesign/icons/CardsIcon";
import { CopyIcon } from "@wizdesign/icons/CopyIcon";
import { EyeIcon } from "@wizdesign/icons/EyeIcon";
import { NoteAddIcon } from "@wizdesign/icons/NoteAddIcon";
import { PencilIcon } from "@wizdesign/icons/PencilIcon";
import { TrashIcon } from "@wizdesign/icons/TrashIcon";
import { WizLogoWizPilotMarkIcon } from "@wizdesign/icons/WizLogoWizPilotMarkIcon";
import type { WizIconComponent } from "@wizdesign/icons";
import type { FigmaMapping } from "../_story/figma";
import { fileIcon } from "../_story/fileIcon";
import { WizButton } from "../WizButton";
import { WizMenuItem } from "../WizMenuItem";
import { WizSearchBar } from "../WizSearchBar";
import { DropdownPanel } from "./WizDropdownMenu";

const actions: [string, WizIconComponent][] = [
  ["View similar", CardsIcon],
  ["Add note", NoteAddIcon],
  ["View variants", EyeIcon],
  ["Duplicate line item", CopyIcon],
  ["View product details", EyeIcon],
  ["Add", EyeIcon],
];
const sorts = [
  ["New arrivals", "Newest products first"],
  ["Name: A to Z", "Alphabetical by product name"],
  ["Name: Z to A", "Reverse alphabetical"],
  ["Price: low to high", "Cheapest first"],
  ["Price: high to low", "Most expensive first"],
  ["Best sellers", "Most ordered in the last 90 days"],
];
const categories = [
  ["Bath Vanity Light", "30,269"],
  ["Chandelier", "4,926"],
  ["Athens", "818"],
  ["Accessories", "246"],
  ["Bella", "220"],
  ["Ballston Urban", "134"],
];

const byType: Record<string, () => ReactNode> = {
  // Figma shows a chevron on the first six rows of the Actions example.
  Actions: () => (
    <DropdownPanel label="Line item actions" width={242}>
      {actions.map(([label, icon]) => (
        <WizMenuItem key={label} icon={icon} submenu>
          {label}
        </WizMenuItem>
      ))}
      <WizMenuItem icon={TrashIcon} tone="destructive">
        Remove from cart
      </WizMenuItem>
    </DropdownPanel>
  ),
  Choices: () => (
    <DropdownPanel label="Sort by" width={381}>
      {sorts.map(([label, description], i) => (
        <WizMenuItem key={label} leading="radio" description={description} checked={i === 0}>
          {label}
        </WizMenuItem>
      ))}
    </DropdownPanel>
  ),
  Described: () => (
    <DropdownPanel label="New skill" layout="spaced" width={320}>
      <WizMenuItem
        leading="tile"
        icon={PencilIcon}
        description="Name and description, then instructions, then a preview."
      >
        Write it yourself
      </WizMenuItem>
      <WizMenuItem
        leading="tile"
        icon={WizLogoWizPilotMarkIcon}
        description="Answer a few questions and WizPilot writes the skill."
      >
        Generate with WizPilot
      </WizMenuItem>
    </DropdownPanel>
  ),
  Export: () => (
    <DropdownPanel header="Download as" layout="inset" width={256}>
      <WizMenuItem
        leading="tile"
        tileBackground={false}
        icon={fileIcon("csv")}
        description="CSV · 88 KB"
      >
        CSV
      </WizMenuItem>
      <WizMenuItem
        leading="tile"
        tileBackground={false}
        icon={fileIcon("pdf")}
        description="PDF · 1.2 MB"
      >
        PDF
      </WizMenuItem>
      <WizMenuItem
        leading="tile"
        tileBackground={false}
        icon={fileIcon("png")}
        description="PNG · 240 KB"
      >
        PNG
      </WizMenuItem>
    </DropdownPanel>
  ),
  Filter: () => <FilterPanel />,
};

/** The Figma "Type=Filter" panel. WizFilterDropdown's Open variants draw it under the trigger. */
export function FilterPanel() {
  return (
    <DropdownPanel
      label="Category"
      width={425}
      search={<WizSearchBar placeholder="Search categories" />}
      footer={
        <>
          <WizButton variant="tertiary-neutral" label="Clear" />
          <WizButton label="Apply" />
        </>
      }
    >
      {categories.map(([label, count], i) => (
        <WizMenuItem key={label} leading="checkbox" count={count} checked={i < 2}>
          {label}
        </WizMenuItem>
      ))}
    </DropdownPanel>
  );
}

const mapping: FigmaMapping = {
  render: (p) => {
    const render = byType[String(p.Type)];
    // Date range and Custom range need a date picker, which isn't built yet.
    return <>{render ? render() : <p>Type={String(p.Type)} is not built yet.</p>}</>;
  },
};
export default mapping;
