# WizStepper: Figma vs Storybook

1/6 variants match (pixelmatch threshold 0.1, anti-aliasing ignored, max 0.1% differing pixels).

| Variant | Result | Differing pixels | Figma size | Story size |
|---|---|---|---|---|
| Steps=2, Current=1 | ✅ match | 16 (0.065%) | 616×40 | 616×40 |
| Steps=2, Current=2 | ❌ differs | 513 (2.096%) | 612×40 | 612×40 |
| Steps=4, Current=1 | ❌ differs | 836 (1.78%) | 1174×40 | 1174×40 |
| Steps=4, Current=2 | ❌ differs | 1852 (3.93%) | 1178×40 | 1178×40 |
| Steps=4, Current=3 | ❌ differs | 2444 (5.196%) | 1176×40 | 1176×40 |
| Steps=4, Current=4 | ❌ differs | 2601 (5.52%) | 1178×40 | 1178×40 |
