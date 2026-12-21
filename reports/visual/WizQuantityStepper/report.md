# WizQuantityStepper: Figma vs Storybook

6/10 variants match (pixelmatch threshold 0.1, anti-aliasing ignored, max 0.1% differing pixels).

| Variant | Result | Differing pixels | Figma size | Story size |
|---|---|---|---|---|
| State=Minimum, Size=sm, Shape=Square | ❌ differs | 49 (0.309%) | 248×64 | 248×64 |
| State=Default, Size=sm, Shape=Square | ✅ match | 0 (0%) | 248×64 | 248×64 |
| State=Add, Size=sm, Shape=Square | ✅ match | 0 (0%) | 248×64 | 248×64 |
| State=Read-only, Size=sm, Shape=Square | ✅ match | 0 (0%) | 188×64 | 188×64 |
| State=Minimum, Size=md, Shape=Square | ❌ differs | 49 (0.219%) | 280×80 | 280×80 |
| State=Default, Size=md, Shape=Square | ✅ match | 0 (0%) | 280×80 | 280×80 |
| State=Add, Size=md, Shape=Square | ✅ match | 0 (0%) | 280×80 | 280×80 |
| State=Minimum, Size=md, Shape=Round | ❌ differs | 39 (0.179%) | 272×80 | 272×80 |
| State=Default, Size=md, Shape=Round | ❌ differs | 43 (0.198%) | 272×80 | 272×80 |
| State=Add, Size=md, Shape=Round | ✅ match | 0 (0%) | 272×80 | 272×80 |
