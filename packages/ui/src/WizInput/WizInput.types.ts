import type { InputHTMLAttributes, ReactNode } from "react";
import type { WizIconComponent } from "@wizdesign/icons";

export type WizInputVariant = "outlined" | "filled";
export type WizInputSize = "sm" | "md" | "lg";
export type WizInputLabelPlacement = "above" | "inline";

export interface WizInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  /** Figma `Variant`: a bordered box (outlined) or a grey box with a bottom line (filled). Default outlined. */
  variant?: WizInputVariant;
  /** Figma `Size`: field height 40 / 48 / 56 px. Default sm; use md in forms, sm in tables and filters. */
  size?: WizInputSize;
  /**
   * Figma `Label placement`: above the field (default, for forms) or inline, on the border
   * (outlined) or inside the field (filled), where height is tight.
   */
  labelPlacement?: WizInputLabelPlacement;
  /** Figma `Label`. Leave it out (Figma Show label=false) only if you give the field an aria-label. */
  label?: ReactNode;
  /**
   * Figma `Helper text`: a hint below the field, read after the label (aria-describedby).
   * With `error`, put the error message here.
   */
  helperText?: ReactNode;
  /** Figma State=Error: red border, label and helper text; sets aria-invalid. */
  error?: boolean;
  /**
   * Figma `Leading icon`, decorative: `iconLeft={SearchIcon}` with
   * `import { SearchIcon } from "@wizdesign/icons/SearchIcon"`.
   */
  iconLeft?: WizIconComponent;
  /** Figma `Trailing icon`, decorative. */
  iconRight?: WizIconComponent;
  /** Called with the new value as the person types. */
  onValueChange?: (value: string) => void;
}
