import { readFileSync } from "node:fs";
import path from "node:path";
import type { Options } from "tsup";

type EsbuildPlugin = NonNullable<Options["esbuildPlugins"]>[number];
type PluginBuild = Parameters<EsbuildPlugin["setup"]>[0];
type BuildResult = Parameters<Parameters<PluginBuild["onEnd"]>[0]>[0];
type Metafile = NonNullable<BuildResult["metafile"]>;

// A "use client" directive at the top of a module, after any whole comments (a comment that
// mentions "use client" doesn't count).
const USE_CLIENT = /^(?:\s+|\/\/[^\n]*(?:\n|$)|\/\*(?:[^*]|\*(?!\/))*\*\/)*(["'])use client\1/;
const JS = /\.(?:c|m)?js$/;

/**
 * esbuild drops module-level directives when it bundles. This plugin puts `"use client";` back
 * at the top of exactly the output files that hold code from a source module marked
 * "use client" (the components, the density context, WizThemeProvider). Every other file stays
 * plain, so React Server Components can import tokens, createWizTheme and the theme helpers.
 *
 * With code splitting it also fails the build if a module that a server component reaches
 * without passing through a client module ends up in a chunk with client code: the directive
 * would turn its exports into client references.
 */
export function addUseClientDirectives(): EsbuildPlugin {
  return {
    name: "use-client-directives",
    setup(build) {
      const cwd = build.initialOptions.absWorkingDir ?? process.cwd();
      const checked = new Map<string, boolean>();
      const isClient = (input: string): boolean => {
        let client = checked.get(input);
        if (client === undefined) {
          try {
            client = USE_CLIENT.test(readFileSync(path.resolve(cwd, input), "utf8"));
          } catch {
            client = false; // esbuild's virtual modules have no file
          }
          checked.set(input, client);
        }
        return client;
      };

      build.onEnd((result) => {
        const { metafile, outputFiles } = result;
        if (!metafile || !outputFiles) return; // tsup always asks esbuild for both
        const serverSide = build.initialOptions.splitting
          ? reachableFromServer(metafile, isClient)
          : new Set<string>();
        const leaks: string[] = [];

        outputFiles.forEach((file, index) => {
          if (!JS.test(file.path)) return;
          const key = path.relative(cwd, file.path).split(path.sep).join("/");
          const inputs = Object.entries(metafile.outputs[key]?.inputs ?? {})
            .filter(([, { bytesInOutput }]) => bytesInOutput > 0)
            .map(([input]) => input);
          const client = inputs.filter(isClient);
          if (client.length === 0) return;

          for (const input of inputs) {
            if (serverSide.has(input)) {
              leaks.push(`  ${key}: ${input} is bundled with ${client.join(", ")}`);
            }
          }
          outputFiles[index] = withText(file.path, `"use client";\n${file.text}`);

          // The directive adds one line at the top, so the source map moves down one line.
          const mapIndex = outputFiles.findIndex((f) => f.path === `${file.path}.map`);
          const mapFile = outputFiles[mapIndex];
          if (mapFile) {
            const map = JSON.parse(mapFile.text) as { mappings: string };
            map.mappings = `;${map.mappings}`;
            outputFiles[mapIndex] = withText(mapFile.path, JSON.stringify(map));
          }
        });

        if (leaks.length > 0) {
          throw new Error(
            'Server-safe code would be marked "use client":\n' +
              `${leaks.join("\n")}\n` +
              "Make sure an entry reaches that module without going through client code " +
              "(as theme/core does for the theme), so esbuild gives it a chunk of its own.",
          );
        }
      });
    },
  };
}

/** Source modules a server component can load: reachable from an entry without a client module. */
function reachableFromServer(metafile: Metafile, isClient: (input: string) => boolean) {
  const reached = new Set<string>();
  const queue = Object.values(metafile.outputs).flatMap((output) =>
    output.entryPoint && !isClient(output.entryPoint) ? [output.entryPoint] : [],
  );
  for (let input = queue.pop(); input !== undefined; input = queue.pop()) {
    if (reached.has(input)) continue;
    reached.add(input);
    for (const imported of metafile.inputs[input]?.imports ?? []) {
      if (!imported.external && !isClient(imported.path)) queue.push(imported.path);
    }
  }
  return reached;
}

function withText(
  filePath: string,
  text: string,
): NonNullable<BuildResult["outputFiles"]>[number] {
  const contents = new TextEncoder().encode(text);
  return { path: filePath, contents, hash: "", text };
}
