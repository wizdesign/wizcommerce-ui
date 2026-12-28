import type { FigmaMapping } from "../_story/figma";
import { WizAvatar } from "../WizAvatar";
import { WizListItem } from "./WizListItem";

// The badge text isn't a Figma property: each format's sample label is written into the
// component, so it is repeated here. The Avatar swap's default is the green "MS" initials.
const BADGE: Record<string, string> = {
  Person: "Decision maker",
  Detail: "8 orders",
  Status: "Active",
};

const mapping: FigmaMapping = {
  render: (p) => {
    const format = String(p.Format);
    return (
      <ul style={{ width: 380, margin: 0, padding: 0 }}>
        <WizListItem
          format={format === "Detail" ? "detail" : format === "Status" ? "status" : "person"}
          title={String(p.Title)}
          subtitle={String(p.Subtitle)}
          avatar={
            p["Show avatar"] === false ? (
              false
            ) : (
              <WizAvatar initials="MS" color="green" size="md" decorative />
            )
          }
          badge={p["Show badge"] === false && format !== "Status" ? undefined : BADGE[format]}
          tag={String(p.Tag)}
          date={String(p.Date)}
          radio={p["Show radio"] === true}
          divider={p["Show divider"] === true}
          selected={p.State === "Selected"}
          onClick={() => {}}
        />
      </ul>
    );
  },
  state: (p) => (p.State === "Hover" ? { hover: true } : undefined),
};
export default mapping;
