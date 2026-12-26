# Play Unabridged in a terminal

Run from the project directory with Node 24. No installation or server is needed. To keep the world loaded between turns, start an interactive session with a slot name of your own.

```sh
node play.mjs --slot mira --repl --changes
```

At the prompt, type just a command or a choice. Try `guide last --limit 1` to find The Last Road, then use the displayed `walk` command. Type `actions last` to find its local choices. Put `--limit 1` on the search itself. A limit given at launch applies to every list in the session.

Type `help` for commands or `quit` to leave. Rerun the same launch command to resume. Omitting `--slot` opens **main**.

## Taking a turn

Use a displayed number or action ID. Numbers refer to the current position and stay consistent across searches and pages. The header shows the slot and turn number. Add `--turn 7` to run a move only if the current turn is exactly 7.

To play one command at a time from the shell, repeat the slot name on every invocation. This example starts a separate game at the inn.

```sh
node play.mjs --slot kitt
node play.mjs --slot kitt "profile:name=Kitt Vale"
node play.mjs --slot kitt go:green go:market buy:wood
node play.mjs --slot kitt actions sell
```

Arguments run left to right. Prefer IDs in batches because each move changes the available numbers. Append `=answer` for text input, quoting the whole argument if it contains spaces. Prefix a choice with `do` if its ID is also a command. Costs and hours appear in brackets. A cross marks an unavailable choice and explains why.

Batches print events, new rooms and changes along the way and choices at the end. A blocked step stops the batch and saves the completed prefix. The one-shot command exits with code 1. Read the final options before resuming. Use `--full` for complete intermediate scenes or `--brief` to omit hints and intermediate descriptions.

## Shorter turns

With `--changes`, after a move you'll see the story, your current position and what's changed since you last saw the local menu. **+** marks a new choice, **~** a changed one. **Gone** lists IDs that disappeared. Use IDs because the numbers may have shifted.

When you return during the same session, an unfinished game or puzzle shows its current position again. **Choices unchanged** refers only to the menu. Time and events may have moved on. Use `actions ball` for the moves in Nine Shutters, `journal ball` for your lead, or `look` for the full numbered view.

The prompt remembers menus until you quit, load or undo. First visits, interrupted commands, major menu changes and `--full` show regular choices. A separate shell invocation with `--changes` compares the start and end of that command when you stay in one place.

## Looking things up

| Command | Shows |
|---|---|
| `look`, `scene`, `actions rope` | Current situation, just the prose, or a search through all available and unavailable choices |
| `status`, `character` | Time, weather, health, coin, skills, profile and active bonuses |
| `training`, `identity`, `gear` | Choose a past or profession, write notes, equip items or save outfits |
| `pack`, `journal`, `deeds`, `log` | Possessions, leads, milestones or recent narrative |
| `note`, `note Check the well after dusk` | Read your personal notes or add a line to them |
| `map`, `map market`, `walk market` | Public roads, route details or travel one step at a time |
| `guide railway`, `wiki Start`, `wiki Travel` | Discover adventures or read the same player articles as in the browser |
| `guide +`, `guide +key --full` | Find adventures connected to your recent travels, or follow links from a specific adventure ID and read the public passage explaining each connection |

`guide` and `map` show exact IDs and titles before partial matches. In `guide + --full`, several connections can share one passage. Each page prints it once and points back to it.

The guide lists public starting points. If you see **Local choices**, use the suggested `actions` search before walking away. Both `actions` and `journal` accept adventure IDs even when the name doesn't appear in the text.

`walk` accepts a destination ID or its full name, ignoring case. It pauses if you lose health or get diverted en route. When you leave the public roads, it can only reach places connected to your current location. Use `look` or `actions` to find an exit before trying to walk home.

Use `--page 2` or `--limit 8` on lists. At the interactive prompt, a bare `--page 2` keeps the previous list, search, page size and display flags such as `--full`. For example, after `actions go: --limit 2`, use `--page 2` to see the next two roads. In separate invocations, repeat the command with the page flag. Searches ignore case.

Use `wiki` with an article ID to read it. Solutions stay folded unless you add `--spoilers`. A blind playtester can stay entirely within the scene and character commands.

The whole message after `note` belongs to one entry. Your notes also appear in `journal`. Use `"profile:note=New text"` to replace all notes or `profile:note=` to clear them. Writing costs no game time and can be undone.

## Saves

The CLI autosaves in `.unabridged/`, separately from browser saves. `slots` lists names. `save before` copies the current position to a new slot while you continue in the same one. `load before` restores it into the active slot. `undo` or `undo 3` rewinds individual actions, including steps in a batch, up to 40. A load can also be undone. Use `--replace` only to overwrite an existing checkpoint.
