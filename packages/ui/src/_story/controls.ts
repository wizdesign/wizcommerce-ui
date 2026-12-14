// Click-only Storybook controls for the Playground stories. Not part of the public API.
// Every prop gets a dropdown, radio, slider, colour picker or switch, never a free-text box.
import { iconRegistry } from "@wiz-design/icons";

/** A dropdown of named choices; the name is shown, the value is passed to the component. */
export function choose(values: Record<string, unknown>) {
  return {
    control: { type: "select" as const },
    options: Object.keys(values),
    mapping: values,
  };
}
/** A dropdown of plain values (shown as they are). */
export function pick(values: readonly (string | number)[]) {
  return { control: { type: "select" as const }, options: [...values] };
}
/** A slider. */
export function slider(min: number, max: number, step = 1) {
  return { control: { type: "range" as const, min, max, step } };
}
/** A dropdown of every icon by name, for icon props: the icon component is passed. */
export const iconChoice = choose({ "(none)": undefined, ...iconRegistry });
/** Not shown: the story sets it, or works it out from other controls. */
export const hidden = { control: false as const, table: { disable: true } };

export const days = Array.from({ length: 31 }, (_, i) => String(i + 1));
