// Renders the repo's own markdown files as Storybook pages, so the guides live in one place.
// Relative links in them point at files in the repo; on the site they open on GitHub instead.

const REPO = "https://github.com/wizdesign/wizcommerce-ui/blob/main/";

/** `file` is the markdown file's path from the repo root, e.g. "docs/migration.md". */
export function forSite(markdown: string, file: string, from?: string, to?: string): string {
  let text = markdown;
  if (from) text = text.slice(text.indexOf(from));
  if (to && text.includes(to)) text = text.slice(0, text.indexOf(to));
  const dir = file.includes("/") ? file.slice(0, file.lastIndexOf("/") + 1) : "";
  return text.replace(/\]\((?!https?:|#|mailto:)([^)\s]+)\)/g, (_, target: string) => {
    const parts = (dir + target).split("/");
    const resolved: string[] = [];
    for (const part of parts) {
      if (part === "..") resolved.pop();
      else if (part !== ".") resolved.push(part);
    }
    return `](${REPO}${resolved.join("/")})`;
  });
}
