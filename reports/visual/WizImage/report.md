# WizImage: Figma vs Storybook

8/14 variants match (pixelmatch threshold 0.1, anti-aliasing ignored, max 0.1% differing pixels).

| Variant | Result | Differing pixels | Figma size | Story size |
|---|---|---|---|---|
| Type=Thumbnail, Product=Lighting-1 | ❌ differs | 24 (0.191%) | 112×112 | 112×112 |
| Type=Thumbnail, Product=Logo | ✅ match | 0 (0%) | 112×112 | 112×112 |
| Type=Row, Product=Lighting-1 | ❌ differs | 40 (0.129%) | 176×176 | 176×176 |
| Type=Row, Product=Logo | ✅ match | 29 (0.094%) | 176×176 | 176×176 |
| Type=Category Card, Product=Lighting-1 | ✅ match | 24 (0.026%) | 336×280 | 336×280 |
| Type=Category Card, Product=Logo | ❌ differs | 207 (0.22%) | 336×280 | 336×280 |
| Type=Card, Product=Lighting-1 | ✅ match | 1 (0%) | 576×480 | 576×480 |
| Type=Card, Product=Logo | ❌ differs | 296 (0.107%) | 576×480 | 576×480 |
| Type=WizPilot Card, Product=Lighting-1 | ✅ match | 0 (0%) | 624×336 | 624×336 |
| Type=WizPilot Card, Product=Logo | ✅ match | 182 (0.087%) | 624×336 | 624×336 |
| Type=Main, Product=Lighting-1 | ✅ match | 43 (0.003%) | 1344×1008 | 1344×1008 |
| Type=Main, Product=Logo | ❌ differs | 3646 (0.269%) | 1344×1008 | 1344×1008 |
| Empty (Row) | ✅ match | 0 (0%) | 176×176 | 176×176 |
| Border (Row) | ❌ differs | 40 (0.129%) | 176×176 | 176×176 |

## Notes

- The Figma sample logo was a third-party brand mark, and this repo is public. The six `Product=Logo` reference images were rebuilt locally (29 Dec) from a made-up mark (`design-data/assets/wiz-image-sample-logo.png`): Figma's muted background, with the mark fitted and centred the way `object-fit: contain` places it. Re-exporting from Figma would bring the old mark back until the Figma sample changes.
- Logo misses (0.11–0.27%) are only the mark's edges: the browser and the rebuild script shrink the 1440 × 970 image with different filters. Size and position line up.
- Photo misses at 56 and 88 px: Figma draws small frames from its own pre-shrunk copy of the image, so edges differ slightly.
