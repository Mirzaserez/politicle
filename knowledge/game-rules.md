# Game rules

| Rule | Where it is implemented |
|---|---|
| Daily reset at each player's local midnight; puzzles keyed by puzzle number | [puzzle-number.ts](../website/src/game/puzzle-number.ts) (local date → number), [Game.tsx](../website/src/ui/components/Game.tsx) (reloads at local midnight) |
| Every prompt is multi-answer | Pipeline validation requires 2+ answers: [validate.py](../pipeline/politicle_pipeline/validate.py) |
| 3 lives per prompt; each wrong guess costs one life | `LIVES_PER_PROMPT` in [rules.ts](../website/src/game/rules.ts), [play-state.ts](../website/src/game/play-state.ts) |
| First correct answer locks the prompt | [play-state.ts](../website/src/game/play-state.ts) `applyGuess` |
| Losing all 3 lives scores 0; no point penalty beyond the life | [play-state.ts](../website/src/game/play-state.ts) |
| Free text with fuzzy matching and aliases; "Did you mean X?" on near matches | [matching.ts](../website/src/game/matching.ts), [GuessInput.tsx](../website/src/ui/components/GuessInput.tsx) |
| Speed never affects score | Scoring takes only tier and hint use: [scoring.ts](../website/src/game/scoring.ts) |
| Hint unlocks 90s after the prompt first opens; timer stored as a start timestamp | `openedAt` saved server-side by [/api/open](../website/src/app/api/open/route.ts); checked by [/api/hint](../website/src/app/api/hint/route.ts) |
| Hint is a hand-written nudge per prompt | `hint` column in the sheet: [questions/README.md](../questions/README.md) |
| Prompt order random, history position random, decided once per day by the pipeline | [ordering.py](../pipeline/politicle_pipeline/ordering.py); position stored in `prompt_id` |

## Implementation choices (not in the spec, recorded in the decision log)

- Prompts are played one at a time in the day's order. A prompt's text is sent to the browser only when it becomes active.
- "Did you mean X?": Yes submits X; No submits the original guess as typed, which then counts as a wrong guess.
- Repeating a wrong guess already made on the same prompt costs no life.
