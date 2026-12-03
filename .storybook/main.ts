import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  stories: ["../packages/ui/src/**/*.stories.@(ts|tsx)", "../docs/**/*.stories.@(ts|tsx)"],
  addons: [
    "@storybook/addon-essentials",
    "@storybook/addon-a11y",
    "storybook-addon-pseudo-states",
  ],
  // Sample photos from Figma (e.g. the avatar sample) for stories only; never shipped.
  staticDirs: [{ from: "../design-data/assets", to: "/figma-assets" }],
  framework: { name: "@storybook/react-vite", options: {} },
  core: { disableTelemetry: true },
  typescript: {
    reactDocgen: "react-docgen-typescript",
    reactDocgenTypescriptOptions: {
      // Union props ("sm" | "md" | "lg", IconName, …) become dropdowns instead of free text.
      shouldExtractLiteralValuesFromEnum: true,
      shouldRemoveUndefinedFromOptional: true,
      // Show the component's own props, not the hundreds inherited from HTML elements.
      propFilter: (prop) => !prop.parent || !/node_modules/.test(prop.parent.fileName),
    },
  },
  viteFinal: async (config) => ({
    ...config,
    esbuild: { ...(config.esbuild || {}), jsx: "automatic" },
  }),
};
export default config;
