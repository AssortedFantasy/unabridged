# Blind playtest handoff

Open the local **Unabridged.html** or run `node play.mjs --slot otter --repl` with your own fresh slot name. [CLI basics](CLI.md) cover saving, batching and undo. Keep source and wiki solutions closed on a first attempt.

Pick one adventure below. In the CLI, type `guide planet` with your chosen ID and use the displayed `walk` command. In the browser, type the ID in **Guide**. Try to form a plan from what you see. Note the first place you lose the thread or start repeating a move without thinking.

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
- **Coming back.** Leave a fire in progress (`summer`) or an inn halfway across a map (`last`). Spend a day elsewhere, save and return. Can you tell what changed and what you were trying to do?
- **Crossovers.** Use **Guide → From your travels** or `guide + --full`. Follow one lead into an older adventure and bring something back. Does it change how you play? Try it in the other order.
- **Crowded saves.** On a narrow screen, resume an old save with many active stories. Find a local action, read the journal, then retrace your route. Flag hidden choices, lost reading position and long stretches of unrelated text.

Report the slot or exported save, action sequence and first surprising line. Include what you expected and what happened. For a balance issue, describe the strategy you stopped having any reason to change.

The expansion passed 2,908 deterministic replays with reload checks across 170 adventures. They reached 1,077 of 1,083 locations and used 18,819 of 30,458 observed action IDs. Untested routes may work. Look especially for dead ends after unusual choices, unclear rules and strategies that make other choices pointless.
