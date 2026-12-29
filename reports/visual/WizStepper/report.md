# WizStepper: Figma vs Storybook

0/6 variants match (pixelmatch threshold 0.1, anti-aliasing ignored, max 0.1% differing pixels).

| Variant | Result | Differing pixels | Figma size | Story size |
|---|---|---|---|---|
| Steps=2, Current=1 | ❌ differs | 325 (1.467%) | 554×40 | 554×40 |
| Steps=2, Current=2 | ❌ differs | 30 (0.136%) | 552×40 | 552×40 |
| Steps=4, Current=1 | ❌ differs | 836 (1.78%) | 1174×40 | 1174×40 |
| Steps=4, Current=2 | ❌ differs | 1852 (3.93%) | 1178×40 | 1178×40 |
| Steps=4, Current=3 | ❌ differs | 2444 (5.196%) | 1176×40 | 1176×40 |
| Steps=4, Current=4 | ❌ differs | 2601 (5.52%) | 1178×40 | 1178×40 |

## Notes

- 29 Dec re-export: sentence-case labels ("Card details"); Steps=2 now hugs its last label (277 / 276 px wide, was 308 / 306).
- Every miss is Figma rounding text widths up to whole pixels ("Address" 55 px in Figma, about 54.5 px in the browser; "Card details" 82 vs about 81.4). Steps sit against the stepper's ends, so the second step and the divider shift by under 1 px. Dots, colours, text styles and gaps line up.
- Steps=2 Current=2 is now 0.136%, down from 2.1%, because the old ~30 px of empty space after "Address" is gone.
