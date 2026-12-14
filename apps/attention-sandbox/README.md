# Attention Sandbox

**Concept:** scaled dot-product attention — how a softmax over query–key scores splits one token's attention across a sentence.

**Illustrative only.** The vectors are seeded from the token text, and each head adds a hand-written bias. The weights are not output from a real model.

## Features
- Sample sentences or your own text (first 16 tokens).
- Four heads, temperature control and a causal mask.
- Token shading, full heatmap, strongest links and row entropy.

## Architecture
| Layer | File | Role |
|---|---|---|
| data | `js/data/samples.js` | Samples, heads, limits, defaults |
| core | `js/core/AttentionEngine.js` | Tokeniser, vectors, attention matrix |
| ui | `js/ui/views.js` | Tokens, heatmap, readouts |
| root | `js/main.js` | Wiring, persistence, shortcuts |

## Shortcuts
`←` `→` token · `h` next head · `c` causal mask · `?` help · `[` `]` other apps · `shift+d` theme

## Tests
From `apps/`: `npm run test:unit` and `npm run test:e2e -- attention-sandbox`.
