# Replay checks

Use `node check.mjs sail --only` for fast iteration. Success is silent. Add `--summary` for counts. This loads core, atlas, the named modules and their dependencies. It runs only the named modules’ tests. Add `--needs lists,fen` to include extra adventures or declare `needs: ['lists', 'fen']` on your module for every focused run. Dependencies are transitive. Keep module IDs identical to filenames without the extension.

Use `node check.mjs sail` to replay against the shared world. During concurrent editing a named run may skip unfinished siblings. Run `node check.mjs` for the strict complete suite. Every replay compares uninterrupted play to a save and reload after each step.

Run `node check.mjs --isolated` to catch missing dependencies across the project. Each adventure plays in its own `--only` world. For example, `node check.mjs sail lists --isolated` tests those two independently, so a route borrowing sailing gear has to declare that dependency. Add `--branches` to probe enabled choices separately in each world. Coverage combines the results. Run the shared world too for interactions.

Run `node --test --test-reporter=dot` for compatibility, subset loading and a terminal playthrough across process restarts. The terminal test uses unique disposable slots.

- Add `--test "name" --trace` to inspect one route or `--purity` to detect view mutations and inconsistent output.
- Use `node check.mjs sail --only --branches --summary` to try every enabled action ID encountered along the routes, including at their endings. Each worker takes one extra move from the first eligible position for each ID, checks the result and reloads it. The script continues from the original position. Counts separate these probes from the authored routes. This checks one situation per ID with default input. Use fuzzing for longer detours and write a replay for outcomes that matter.
- Replay and exploratory checks flag visible `NaN`, `undefined` and `[object Object]` in choices, scenes, journal entries and new log lines. Save mismatches give the first differing field and both values. A missing entry that reloads as `null` can indicate a sparse array.
- Use `node fuzz.mjs sail --only --runs 5 --steps 40` to branch off scripted routes and try less common choices. Prefixes replay authored text answers. Exploratory actions accept input defaults. Failures include a seed and a command to reproduce the walk.
- Add `--coverage` to list visited places and observed action IDs. Unverified content may still be reachable.
- Add `--timing` to separate module loading and game setup from replay time. Timings exclude Node startup.
- The entire suite uses up to eight workers. Set `--jobs 1` for serial integration. Focused runs stay serial by default. Each worker runs real full replays including save comparisons.
- Use `node check.mjs --explore --only --needs sail go:green go:market go:quay` to inspect state and action IDs after a route.
- Run `node --test` for engine, save compatibility and tooling regressions.
- `node compare.mjs --summary` compares first visits by 18 trained characters using real travel and gear. `--gaps` lists unchanged public stops. This is a sample of the opening, not evidence of depth or balanced difficulty.
