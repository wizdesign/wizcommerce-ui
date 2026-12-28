# WizImage: Figma vs Storybook

9/14 variants match (pixelmatch threshold 0.1, anti-aliasing ignored, max 0.1% differing pixels).

| Variant | Result | Differing pixels | Figma size | Story size |
|---|---|---|---|---|
| Type=Thumbnail, Product=Lighting-1 | ❌ differs | 24 (0.191%) | 112×112 | 112×112 |
| Type=Thumbnail, Product=Logo | ❌ differs | 30 (0.239%) | 112×112 | 112×112 |
| Type=Row, Product=Lighting-1 | ❌ differs | 40 (0.129%) | 176×176 | 176×176 |
| Type=Row, Product=Logo | ❌ differs | 321 (1.036%) | 176×176 | 176×176 |
| Type=Category Card, Product=Lighting-1 | ✅ match | 24 (0.026%) | 336×280 | 336×280 |
| Type=Category Card, Product=Logo | ✅ match | 56 (0.06%) | 336×280 | 336×280 |
| Type=Card, Product=Lighting-1 | ✅ match | 1 (0%) | 576×480 | 576×480 |
| Type=Card, Product=Logo | ✅ match | 6 (0.002%) | 576×480 | 576×480 |
| Type=WizPilot Card, Product=Lighting-1 | ✅ match | 0 (0%) | 624×336 | 624×336 |
| Type=WizPilot Card, Product=Logo | ✅ match | 14 (0.007%) | 624×336 | 624×336 |
| Type=Main, Product=Lighting-1 | ✅ match | 43 (0.003%) | 1344×1008 | 1344×1008 |
| Type=Main, Product=Logo | ✅ match | 666 (0.049%) | 1344×1008 | 1344×1008 |
| Empty (Row) | ✅ match | 0 (0%) | 176×176 | 176×176 |
| Border (Row) | ❌ differs | 40 (0.129%) | 176×176 | 176×176 |
