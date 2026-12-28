import type { FigmaMapping } from "../_story/figma";
import { WizAvatar } from "../WizAvatar";
import { WizNoteItem } from "./WizNoteItem";

// The avatar is exposed in Figma; its default is the green "RS" initials.
const mapping: FigmaMapping = {
  render: (p) => (
    <ul style={{ width: 460, margin: 0, padding: 0 }}>
      <WizNoteItem
        author={String(p.Author)}
        timestamp={String(p.Timestamp)}
        note={String(p.Note)}
        edited={p.Edited === true}
        avatar={<WizAvatar initials="RS" color="green" size="md" decorative />}
        onEdit={p["Show menu"] === false ? undefined : () => {}}
        onDelete={p["Show menu"] === false ? undefined : () => {}}
        editing={p.State === "Editing"}
        onSave={() => {}}
        onCancel={() => {}}
      />
    </ul>
  ),
  state: (p) =>
    p.State === "Hover"
      ? { hover: true }
      : p.State === "Focus"
        ? { focusVisible: true, focusWithin: true }
        : undefined,
};
export default mapping;
