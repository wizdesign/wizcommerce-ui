import * as tokens from "@wizdesign/tokens";
import * as theme from "./core";

// core.ts lists the token exports by name (see the comment there), so a token added to
// @wizdesign/tokens must be added there too, or @wizdesign/ui/theme silently lacks it.
describe("@wizdesign/ui/theme", () => {
  it("re-exports every value @wizdesign/tokens exports", () => {
    const missing = Object.keys(tokens).filter(
      (name) =>
        (theme as Record<string, unknown>)[name] !== (tokens as Record<string, unknown>)[name],
    );
    expect(missing).toEqual([]);
  });
});
