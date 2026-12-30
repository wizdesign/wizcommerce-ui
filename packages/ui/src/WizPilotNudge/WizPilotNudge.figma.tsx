import type { FigmaMapping } from "../_story/figma";
import { WizPilotNudge } from "./WizPilotNudge";
import type { WizPilotNudgeType } from "./WizPilotNudge.types";

const noop = () => {};
const TYPE: Record<string, WizPilotNudgeType> = {
  WizPilotInsightNudge: "insight",
  WizPilotFrictionNudge: "friction",
  WizPilotQueryStrip: "query-strip",
  WizPilotSuggestions: "suggestions",
};
// Figma's prompts are nested WizButtons, not properties: these are the labels each variant shows.
const PROMPTS: Record<string, string[]> = {
  "WizPilotInsightNudge/Web": [
    "Who ordered this and how often",
    "What’s bought with it?",
    "Open orders holding this SKU",
  ],
  "WizPilotFrictionNudge/Web": ["Describe it"],
  "WizPilotQueryStrip/Web": [
    "Which of these 142 orders are at risk of slipping?",
    "Group by ship",
    "Compare to last month",
    "Which customers are behind on payments?",
  ],
  "WizPilotQueryStrip/Mobile": [
    "Whic order is at risk of slipping",
    "Group by ship",
    "Compare to last month",
    "Which customers are behind on payments?",
  ],
  "WizPilotSuggestions/Mobile": [
    "Who ordered this and how often",
    "What’s bought with it?",
    "Open orders holding this SKU",
  ],
};

const mapping: FigmaMapping = {
  render: (p) => {
    const type = String(p.Type);
    const device = String(p.Device);
    const prompts = (PROMPTS[`${type}/${device}`] ?? []).map((label) => ({
      label,
      onClick: noop,
    }));
    // Figma names its text properties per Type, and on Suggestions "Title" is the Close tab.
    if (type === "WizPilotSuggestions")
      return (
        <WizPilotNudge
          type="suggestions"
          device="mobile"
          title={String(p["Body (WizPilotSuggestions · Mobile)"])}
          closeLabel={String(p["Title (WizPilotSuggestions · Mobile)"])}
          menuLabel={String(p["Body 2"])}
          prompts={prompts}
          onDismiss={noop}
          onMenuClick={noop}
        />
      );
    if (type === "WizPilotQueryStrip")
      return device === "Web" ? (
        <WizPilotNudge type="query-strip" title={String(p.Label)} prompts={prompts} />
      ) : (
        <WizPilotNudge
          type="query-strip"
          device="mobile"
          title={String(p["Title (WizPilotQueryStrip · Mobile)"])}
          body={String(p["Body (WizPilotQueryStrip · Mobile)"])}
          prompts={prompts}
        />
      );
    return (
      <WizPilotNudge
        type={TYPE[type]}
        title={String(p[`Title (${type} · Web)`])}
        body={String(p[`Body (${type} · Web)`])}
        prompts={prompts}
        onDismiss={noop}
      />
    );
  },
};
export default mapping;
