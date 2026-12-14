import * as tokens from "@wiz-design/tokens";
import * as theme from "./core";

// core.ts lists the token exports by name (see the comment there), so a token added to
// @wiz-design/tokens must be added there too, or @wiz-design/ui/theme silently lacks it.
describe("@wiz-design/ui/theme", () => {
  it("re-exports every value @wiz-design/tokens exports", () => {
    const missing = Object.keys(tokens).filter(
      (name) =>
        (theme as Record<string, unknown>)[name] !== (tokens as Record<string, unknown>)[name],
    );
    expect(missing).toEqual([]);
  });
});
