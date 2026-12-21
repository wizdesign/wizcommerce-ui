# WizPipelineStepper: Figma vs Storybook

5/7 variants match (pixelmatch threshold 0.1, anti-aliasing ignored, max 0.1% differing pixels).

| Variant | Result | Differing pixels | Figma size | Story size |
|---|---|---|---|---|
| Type=Linear, Won=True | ✅ match | 3 (0.003%) | 880×108 | 880×108 |
| Type=Stage Skip, Won=True | ❌ differs | 1534 (1.614%) | 880×108 | 880×108 |
| Type=Linear, Won=False | ✅ match | 84 (0.088%) | 880×108 | 880×108 |
| Type=Stage Skip, Won=False | ❌ differs | 2531 (2.663%) | 880×108 | 880×108 |
| Type=Compact, Won=False | ✅ match | 15 (0.053%) | 880×32 | 880×32 |
| Type=Compact, Won=True | ✅ match | 0 (0%) | 880×32 | 880×32 |
| Type=Compact, Won=Lost | ✅ match | 18 (0.064%) | 880×32 | 880×32 |
