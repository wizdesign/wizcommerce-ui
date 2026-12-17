# WizInput: Figma vs Storybook

10/12 variants match (pixelmatch threshold 0.1, anti-aliasing ignored, max 0.1% differing pixels).

| Variant | Result | Differing pixels | Figma size | Story size |
|---|---|---|---|---|
| Variant=Outlined, Size=sm, State=Empty, Label placement=Above | ✅ match | 4 (0.006%) | 560×124 | 560×124 |
| Variant=Outlined, Size=md, State=Has value, Label placement=Above | ✅ match | 2 (0.002%) | 560×144 | 560×144 |
| Variant=Outlined, Size=md, State=Focused, Label placement=Above | ✅ match | 20 (0.023%) | 576×152 | 576×152 |
| Variant=Outlined, Size=md, State=Error, Label placement=Above | ❌ size differs | 0 (100%) | 560×185 | 560×186 |
| Variant=Outlined, Size=lg, State=Disabled, Label placement=Above | ✅ match | 0 (0%) | 560×168 | 560×168 |
| Variant=Outlined, Size=md, State=Read only, Label placement=Above | ✅ match | 1 (0.001%) | 560×144 | 560×144 |
| Variant=Filled, Size=md, State=Has value, Label placement=Above | ✅ match | 1 (0.001%) | 560×152 | 560×152 |
| Variant=Filled, Size=md, State=Error, Label placement=Above | ❌ size differs | 0 (100%) | 560×185 | 560×186 |
| Variant=Outlined, Size=md, State=Has value, Label placement=Inline | ✅ match | 6 (0.007%) | 560×158 | 560×158 |
| Variant=Outlined, Size=sm, State=Focused, Label placement=Inline | ✅ match | 28 (0.035%) | 576×140 | 576×140 |
| Variant=Filled, Size=md, State=Has value, Label placement=Inline | ✅ match | 1 (0.001%) | 560×140 | 560×140 |
| Variant=Filled, Size=lg, State=Read only, Label placement=Inline | ✅ match | 1 (0.001%) | 560×164 | 560×164 |
