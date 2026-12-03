import type { HTMLAttributes, ReactNode } from "react";

export interface WizKeyValueRowProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Figma `Label`: the name of the property. */
  label: ReactNode;
  /** Figma `Value`: the value. Wraps when long. */
  value: ReactNode;
}
