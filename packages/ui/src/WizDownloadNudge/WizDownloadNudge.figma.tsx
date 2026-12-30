import type { FigmaMapping } from "../_story/figma";
import { WizDownloadNudge } from "./WizDownloadNudge";

const noop = () => {};

const mapping: FigmaMapping = {
  render: (p) => (
    <WizDownloadNudge
      state={String(p.State).toLowerCase() as "downloading" | "success" | "error"}
      fileName={String(p["File name"])}
      // Figma's bar is 190 of 328 px filled.
      progress={(190 / 328) * 100}
      onAction={p.Action === false ? undefined : noop}
      onClose={p.Dismissible === false ? undefined : noop}
      autoHideDuration={null}
    />
  ),
};
export default mapping;
