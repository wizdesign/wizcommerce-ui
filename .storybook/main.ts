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
  typescript: { reactDocgen: "react-docgen-typescript" },
  viteFinal: async (config) => ({
    ...config,
    esbuild: { ...(config.esbuild || {}), jsx: "automatic" },
  }),
};
export default config;
