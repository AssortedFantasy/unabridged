# Play Unabridged in a terminal

Run from the project directory with Node 24. No installation or server is needed.

```sh
node play.mjs
node play.mjs go:green
node play.mjs actions
node play.mjs help
```

Each invocation resumes the **main** slot. For an independent playtest, use a fresh name and repeat `--slot NAME` on every invocation. Alternatively, keep one session open with `node play.mjs --slot mira --repl`. At its prompt type only the arguments, such as `look`, `1` or `quit`.

## Taking a turn

Use a displayed number or action ID. Numbers refer to the current position and stay consistent across searches and pages. The header shows the slot and turn number. Add `--turn 7` to reject a command if the position has moved past turn 7.

```sh
node play.mjs --slot mira
node play.mjs --slot mira "profile:name=Mira Bell"
node play.mjs --slot mira go:green go:market buy:wood
node play.mjs --slot mira actions sell
```

Arguments run left to right. Prefer IDs in batches because each move changes the available numbers. Append `=answer` for text input, quoting the whole argument if it contains spaces. Prefix a choice with `do` if its ID is also a command. Costs and hours appear in brackets. A cross marks an unavailable choice and explains why.

Batches print events, new rooms and changes along the way and choices at the end. A blocked step stops the batch and saves the completed prefix. The one-shot command exits with code 1. Read the final options before resuming. Use `--full` for complete intermediate scenes or `--brief` to omit hints and intermediate descriptions.

## Shorter turns

Use `node play.mjs --slot mira --repl --changes` to explore one choice at a time. After a move you'll see the story, your current position and what's changed since you last saw the local menu. **+** marks a new choice, **~** a changed one. **Gone** lists IDs that disappeared. Use IDs because the numbers may have shifted. Type `look` to get the full, numbered view again, or `actions rope` to check one subject.

The prompt remembers each place for this session. When you return, you'll see the current scene again, including an unfinished game or puzzle, with just the menu changes. A separate invocation with `--changes` compares the start and end of the command when you stay in one place. First visits, interrupted commands, major menu changes and `--full` still show regular choices. Add `--brief` to omit hints. Use a batch when you already know several moves.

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

`guide` and `map` show exact IDs and titles before partial matches. Use `guide last --limit 1` to find The Last Road. In `guide + --full`, several connections can share one passage. Each page prints it once and points back to it.

Use the same adventure ID with `actions` or `journal` even when its name doesn't appear in the text. For example, `journal ball` finds your Nine Shutters match. The guide lists public starting points and flags local choices when you can already interact with a story here.

`walk` accepts a destination ID or its full name, ignoring case. When you leave the public roads, it can only reach places connected to your current location. Use `look` or `actions` to find an exit before trying to walk home.

Use `--page 2` or `--limit 8` on lists. At the interactive prompt, a bare `--page 2` keeps the previous list, search and page size. For example, after `actions go: --limit 2`, use `--page 2` to see the next two roads. In separate invocations, repeat the command with the page flag. Searches ignore case.

Use `wiki` with an article ID to read it. Solutions stay folded unless you add `--spoilers`. A blind playtester can stay entirely within the scene and character commands.

The whole message after `note` belongs to one entry. Your notes also appear in `journal`. Use `"profile:note=New text"` to replace all notes or `profile:note=` to clear them. Writing costs no game time and can be undone.

## Saves

The CLI autosaves in `.unabridged/`, separately from browser saves. `slots` lists names. `save before` copies the current position to a new slot while you continue in the same one. `load before` restores it into the active slot. `undo` or `undo 3` rewinds individual actions, including steps in a batch, up to 40. A load can also be undone. Use `--replace` only to overwrite an existing checkpoint.
