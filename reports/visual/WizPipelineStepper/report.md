# WizPipelineStepper: Figma vs Storybook

7/7 variants match (pixelmatch threshold 0.1, anti-aliasing ignored, max 0.1% differing pixels).

| Variant | Result | Differing pixels | Figma size | Story size |
|---|---|---|---|---|
| Type=Linear, Won=True | ✅ match | 3 (0.003%) | 880×108 | 880×108 |
| Type=Stage Skip, Won=True | ✅ match | 9 (0.009%) | 880×108 | 880×108 |
| Type=Linear, Won=False | ✅ match | 35 (0.037%) | 880×108 | 880×108 |
| Type=Stage Skip, Won=False | ✅ match | 38 (0.04%) | 880×108 | 880×108 |
| Type=Compact, Won=False | ✅ match | 2 (0.007%) | 880×32 | 880×32 |
| Type=Compact, Won=True | ✅ match | 0 (0%) | 880×32 | 880×32 |
| Type=Compact, Won=Lost | ✅ match | 2 (0.007%) | 880×32 | 880×32 |
