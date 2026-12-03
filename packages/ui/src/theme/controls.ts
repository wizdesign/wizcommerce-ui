import type { CSSObject } from "@mui/material/styles";

/**
 * A native input laid exactly over its drawn control: invisible, but it keeps the real keyboard,
 * form and screen-reader behaviour. The visuals react to it with `input:… + .visual` selectors.
 */
export const hiddenInput: CSSObject = {
  position: "absolute",
  inset: 0,
  width: "100%",
  height: "100%",
  margin: 0,
  opacity: 0,
  cursor: "inherit",
  zIndex: 1,
};
