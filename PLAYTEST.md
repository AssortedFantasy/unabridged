# Blind playtest handoff

Open the local **Unabridged.html** or run `node play.mjs --slot otter --repl --changes` with your own fresh slot name. Keep the prompt open between turns. [CLI basics](CLI.md) cover saving, batching and undo. Keep source and wiki solutions closed on a first attempt.

Pick any adventure. The groups below divide the expansion for parallel testing. In the browser, type the ID in **Guide**. At the CLI prompt, replace `ball` in `guide ball --limit 1` with your chosen ID. Check **Local choices** if offered. Otherwise, follow the displayed `walk` command. Use `actions` with the same ID to find matching choices or `look` for the full menu.

Try to form a plan from what you see. Note the first place you lose the thread or start repeating a move without thinking.

| Group | New adventures to divide among testers |
| --- | --- |
| 1 | `affairs` · `aqueduct` · `ball` · `banner` · `bastion` |
| 2 | `bonfire` · `canal` · `caravanserai` · `chrome` · `clockworks` |
| 3 | `confession` · `continuum` · `cousins` · `coven` · `cradle` |
| 4 | `crown` · `curse` · `derby` · `descent` · `djinn` |
| 5 | `doubles` · `draughts` · `fairy` · `familiars` · `forest` |
| 6 | `fossil` · `foundry` · `furnaces` · `glacier` · `gospel` |
| 7 | `gryphon` · `hearth` · `hostages` · `hungerpit` · `lantern` |
| 8 | `last` · `legacy` · `loom` · `machine` · `masters` |
| 9 | `maze` · `mimic` · `mirrorland` · `monsoon` · `necro` |
| 10 | `parasite` · `planet` · `plateau` · `playhouse` · `quarry` |
| 11 | `ratking` · `regatta` · `reliquary` · `river` · `royal` |
| 12 | `seaside` · `signal` · `singular` · `summer` · `supper` |
| 13 | `taiga` · `tenement` · `truce` · `waking` · `wheelhouse` |

## Where play will tell us more

- **Getting started.** Try Nine Shutters (`ball`) or the lamp (`djinn`) fresh from the inn. Can you predict the consequences of your first risky choice? Can you recover from a bad one?
- **Coming back.** Leave a fire in progress (`summer`) or an inn halfway across a map (`last`). Spend a day elsewhere. Check the journal and find your way back. In the CLI, try `journal summer` or `journal last`. Compare a return in the same session with quitting and reopening the same slot. **Choices unchanged** describes the menu alone. Can you tell what happened while you were away and what you were trying to do?
- **Crossovers.** Use **Guide → From your travels** or `guide + --full`. Follow one lead into an older adventure and bring something back. Does it change how you play? Try it in the other order.
- **Crowded saves.** On a narrow screen, resume an old save with many active stories. Find a local action, read the journal, then retrace your route. Flag hidden choices, lost reading position and long stretches of unrelated text.

Report the slot or exported save, action sequence and first surprising line. Include what you expected and what happened. For a balance issue, describe the strategy you stopped having any reason to change.

## After playing blind

Try an older adventure on its own. Then return with a skill, obligation or companion from elsewhere. Test one expectation that follows from the fiction. A surprising advantage can be the reward for understanding the world. Look closely at whether a strategy still involves decisions and whether the game keeps its promises.

For a quick check of alternate actions at real replay positions, run `node check.mjs YOURID --only --branches --summary`. For longer detours use `node fuzz.mjs YOURID --only --runs 6`. Omit `--only` to include the rest of the world. [Replay checks](TESTS.md) explains the coverage numbers and how to reproduce failures. An action tried in one situation can still break in another.
