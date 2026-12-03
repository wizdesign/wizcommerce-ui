import { forwardRef } from "react";
import { styled } from "@mui/material/styles";
import { color, space, textStyle } from "../theme";
import type { WizKeyValueRowProps } from "./WizKeyValueRow.types";

const Row = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "flex-start",
  width: "100%",
  // Figma binds the raw spacing/2 and spacing/4; spacing/component/sm and /lg are the same values.
  padding: `${space(theme, "desktop", "component/sm")} 0`,
  gap: space(theme, "desktop", "component/lg"),
}));
const Label = styled("dt")(({ theme }) => ({
  ...textStyle(theme, "Text/SM/Regular"),
  margin: 0,
  flexShrink: 0,
  whiteSpace: "nowrap",
  color: color(theme, "text/secondary"),
}));
const Value = styled("dd")(({ theme }) => ({
  ...textStyle(theme, "Text/SM/Regular"),
  margin: 0,
  flex: "1 1 0",
  minWidth: 0,
  textAlign: "right",
  color: color(theme, "text/primary"),
}));

/**
 * A label and its value on one line. Rows render a <dt>/<dd> pair, so put them inside a <dl>
 * and screen readers read each label with its value.
 */
export const WizKeyValueRow = forwardRef<HTMLDivElement, WizKeyValueRowProps>(
  function WizKeyValueRow({ label, value, ...rest }, ref) {
    return (
      <Row ref={ref} {...rest}>
        <Label>{label}</Label>
        <Value>{value}</Value>
      </Row>
    );
  },
);
