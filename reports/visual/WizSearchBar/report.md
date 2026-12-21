# WizSearchBar: Figma vs Storybook

13/14 variants match (pixelmatch threshold 0.1, anti-aliasing ignored, max 0.1% differing pixels).

| Variant | Result | Differing pixels | Figma size | Story size |
|---|---|---|---|---|
| Size=md, State=default, ImageSuggestion=true | ✅ match | 4 (0.007%) | 680×80 | 680×80 |
| Size=md, State=default, ImageSuggestion=false | ✅ match | 4 (0.007%) | 680×80 | 680×80 |
| Size=md, State=hover, ImageSuggestion=true | ✅ match | 4 (0.007%) | 680×80 | 680×80 |
| Size=md, State=hover, ImageSuggestion=false | ✅ match | 4 (0.007%) | 680×80 | 680×80 |
| Size=md, State=focused, ImageSuggestion=true | ✅ match | 4 (0.007%) | 680×80 | 680×80 |
| Size=md, State=focused, ImageSuggestion=false | ✅ match | 4 (0.007%) | 680×80 | 680×80 |
| Size=md, State=filled, ImageSuggestion=true | ✅ match | 12 (0.022%) | 680×80 | 680×80 |
| Size=md, State=filled, ImageSuggestion=false | ✅ match | 12 (0.022%) | 680×80 | 680×80 |
| Size=sm, State=default, ImageSuggestion=false | ✅ match | 5 (0.022%) | 360×64 | 360×64 |
| Size=sm, State=hover, ImageSuggestion=false | ✅ match | 5 (0.022%) | 360×64 | 360×64 |
| Size=sm, State=focused, ImageSuggestion=false | ✅ match | 5 (0.022%) | 360×64 | 360×64 |
| Size=sm, State=filled, ImageSuggestion=false | ❌ differs | 33 (0.143%) | 360×64 | 360×64 |
| Size=md, State=disabled, ImageSuggestion=true | ✅ match | 1 (0.002%) | 680×80 | 680×80 |
| Size=sm, State=disabled, ImageSuggestion=false | ✅ match | 0 (0%) | 360×64 | 360×64 |
