import "../packages/ui/fonts.css";
import type { Decorator, Preview } from "@storybook/react-vite";
import { WizThemeProvider, type ColorMode, type Density } from "../packages/ui/src/theme";

const withWizTheme: Decorator = (Story, context) => {
  const mode = (context.globals.mode ?? "light") as ColorMode;
  const density = (context.parameters.density ??
    context.globals.density ??
    "desktop") as Density;
  return (
    <WizThemeProvider mode={mode} density={density}>
      <Story />
    </WizThemeProvider>
  );
};

const preview: Preview = {
  decorators: [withWizTheme],
  globalTypes: {
    mode: {
      description: "Figma Semantic colour mode",
      toolbar: { title: "Mode", icon: "mirror", items: ["light", "dark"], dynamicTitle: true },
    },
    density: {
      description: "Figma Layout / Typography mode",
      toolbar: {
        title: "Density",
        icon: "mobile",
        items: ["desktop", "tablet", "mobile"],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { mode: "light", density: "desktop" },
  parameters: {
    layout: "centered",
    // Event handlers, children and refs can't be edited in the panel, so they're not listed.
    controls: { expanded: true, exclude: /^(on[A-Z].*|children|ref)$/ },
    a11y: { test: "error" },
  },
};
export default preview;
