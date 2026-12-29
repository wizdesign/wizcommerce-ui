import type { FigmaMapping } from "../_story/figma";
import { WizToast } from "./WizToast";

const noop = () => {};

const mapping: FigmaMapping = {
  render: (p) => {
    const success = p.Type === "Success";
    const mobile = p.Platform === "Mobile";
    return (
      <WizToast
        type={success ? "success" : "error"}
        platform={mobile ? "mobile" : "web"}
        message={String(p.Message)}
        action={
          p.Action === false ? undefined : { label: success ? "Undo" : "Retry", onClick: noop }
        }
        dismissible={p.Dismissible !== false}
        onClose={noop}
        autoHideDuration={null}
        // Figma's Mobile frame is 343 px: a 375 px screen minus 16 px margins.
        style={mobile ? { width: 343 } : undefined}
      />
    );
  },
};
export default mapping;
