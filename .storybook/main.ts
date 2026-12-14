import type { StorybookConfig } from "@storybook/react-vite";
import { defaultClientConditions } from "vite";

const config: StorybookConfig = {
  stories: ["../packages/ui/src/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-a11y", "storybook-addon-pseudo-states"],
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
  viteFinal: async (config) => {
    const rolldownOptions = config.build?.rolldownOptions ?? {};
    const { onwarn } = rolldownOptions;
    return {
      ...config,
      esbuild: { ...(config.esbuild || {}), jsx: "automatic" },
      resolve: {
        ...config.resolve,
        // @wiz-design/tokens and @wiz-design/icons load from their source, so Storybook needs no
        // build of them first.
        conditions: [
          "@wiz-design/source",
          ...(config.resolve?.conditions ?? defaultClientConditions),
        ],
      },
      build: {
        ...config.build,
        rolldownOptions: {
          ...rolldownOptions,
          // Storybook only runs in the browser, so the "use client" lines in our components and
          // in MUI mean nothing here. Rolldown warns about each one, over 100 in all, which
          // buries real warnings. Every other warning still prints.
          onwarn(warning, defaultHandler) {
            const isUseClient =
              warning.code === "MODULE_LEVEL_DIRECTIVE" &&
              warning.message.includes('"use client"');
            if (isUseClient) return;
            if (onwarn) onwarn(warning, defaultHandler);
            else defaultHandler(warning);
          },
        },
      },
    };
  },
};
export default config;
