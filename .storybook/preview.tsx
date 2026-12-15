import "@wizdesign/fonts/fonts.css";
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

// Load every face in @wizdesign/fonts before the first story renders. A browser only fetches a
// font once text needs it, so a story that measures text on mount (an open Tooltip positions
// itself against its anchor) would otherwise measure the fallback font and keep that position
// after the web font swaps in. In an app the fonts are usually cached by then.
const fontsLoaded = Promise.all(
  [
    '400 1em "General Sans"',
    '500 1em "General Sans"',
    '600 1em "General Sans"',
    '350 1em "Recife Text"',
    '400 1em "Recife Text"',
    '500 1em "Recife Text"',
    '400 1em "JetBrains Mono"',
    '500 1em "JetBrains Mono"',
  ].map((font) => document.fonts.load(font)),
);

const preview: Preview = {
  decorators: [withWizTheme],
  loaders: [
    async () => {
      await fontsLoaded;
      return {};
    },
  ],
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
  // A Docs page per component: its description, props table and stories.
  tags: ["autodocs"],
};
export default preview;
